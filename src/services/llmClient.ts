import type {
  AnnaHostRpcError,
  AnnaLlmRequest,
} from "../types/anna";
import type {
  DeckGenerateRequest,
  DeckResponse,
  DeckThemeId,
  LlmCallMeta,
  OutlineItem,
  OutlineRequest,
  OutlineResponse,
  PresentationOutline,
  Slide,
  SlideDeck,
  SlideLayout,
  SlideRefineRequest,
  SlideRefineResponse,
} from "../types/slide";
import {
  buildMockDeck,
  buildMockOutline,
  buildMockRefinedSlide,
} from "../mocks/mockDeck";
import { connectAnnaRuntime } from "./annaRuntime";

/**
 * Primary zero-quota Mock switch controlled by Vite environment variable `VITE_USE_MOCK=true`.
 * Production builds (`.env.production`) set `VITE_USE_MOCK=false`, ensuring all AI calls
 * strictly go through Anna Host API (`anna.llm.stream` / `anna.llm.complete`) with zero external API keys.
 */
export const IS_MOCK_MODE = import.meta.env.VITE_USE_MOCK === "true";

const VALID_LAYOUTS: SlideLayout[] = [
  "cover",
  "bullets",
  "two-column",
  "metrics",
  "timeline",
  "closing",
];

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function normalizeLayout(value: unknown, fallback: SlideLayout): SlideLayout {
  if (typeof value === "string" && VALID_LAYOUTS.includes(value as SlideLayout)) {
    return value as SlideLayout;
  }
  return fallback;
}

/**
 * Extract JSON object from raw LLM text (handles markdown ```json fences and prose wrappers).
 */
export function extractJsonFromLlmText<T>(rawText: string): T {
  const trimmed = rawText.trim();
  if (!trimmed) {
    throw new Error("模型返回内容为空，请重试。");
  }

  // 1. Direct parse
  try {
    return JSON.parse(trimmed) as T;
  } catch {
    // Continue to fenced extraction
  }

  // 2. Markdown code block extraction
  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fencedMatch?.[1]) {
    try {
      return JSON.parse(fencedMatch[1].trim()) as T;
    } catch {
      // Continue to brace slice
    }
  }

  // 3. First '{' to last '}' slice
  const firstBrace = trimmed.indexOf("{");
  const lastBrace = trimmed.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    const candidate = trimmed.slice(firstBrace, lastBrace + 1);
    try {
      return JSON.parse(candidate) as T;
    } catch (err) {
      throw new Error(
        `无法解析模型返回的 JSON：${err instanceof Error ? err.message : "格式异常"}`
      );
    }
  }

  throw new Error("模型未返回合法的 JSON 结构，请尝试重新生成。");
}

function formatAnnaLlmError(err: unknown): Error {
  const rpcErr = err as AnnaHostRpcError | undefined;
  const code = String(rpcErr?.data?.errorCode ?? rpcErr?.code ?? rpcErr?.name ?? "");

  if (code === "APP_QUOTA_EXCEEDED" || code === "quota_exceeded") {
    const required = rpcErr?.data?.requiredCu;
    const remaining = rpcErr?.data?.remainingCu;
    const detail =
      required != null && remaining != null
        ? `（本次预估需 ${required} CU，当前剩余 ${remaining} CU）`
        : "";
    return new Error(`Anna 账户 AI 额度不足${detail}，请充值或减少页数后重试。`);
  }

  if (code === "llm_disabled" || code === "not_implemented") {
    return new Error(
      "当前 Anna 本地调试环境禁用了宿主 LLM（--no-llm）。请使用 `anna-app dev --llm real` 或在 `.env.development` 中开启 `VITE_USE_MOCK=true`。"
    );
  }

  if (code === "APP_NOT_GRANTED") {
    return new Error("当前 Anna App 尚未启用或账号未订阅 AI 服务，请检查应用安装状态。");
  }

  if (code === "APP_PROVIDER_ERROR") {
    const rawMsg = rpcErr?.message ? `：${rpcErr.message}` : "";
    return new Error(
      `Anna 宿主 LLM 调用失败（APP_PROVIDER_ERROR${rawMsg}）。请确认 Anna 设置中已启用默认模型。`
    );
  }

  if (err instanceof Error) {
    return err;
  }

  return new Error("调用 Anna 宿主 AI 失败，请稍后重试。");
}

interface RawLlmInvocationResult {
  text: string;
  model: string;
  latencyMs: number;
  totalTokens?: number;
  truncated: boolean;
}

function extractTextFromCompleteResponse(raw: unknown): {
  text: string;
  model: string;
  totalTokens?: number;
  truncated: boolean;
  stopReason?: string;
  reasoningTokens?: number;
} {
  const obj = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  // Handle both unwrapped result and { ok: true, result: ... } envelope defensively
  const payload =
    obj.result && typeof obj.result === "object" && !obj.content
      ? (obj.result as Record<string, unknown>)
      : obj;

  let text = "";
  const content = payload.content;
  if (typeof content === "string") {
    text = content;
  } else if (Array.isArray(content)) {
    text = content
      .map((block) => {
        if (typeof block === "string") return block;
        if (block && typeof block === "object" && typeof (block as Record<string, unknown>).text === "string") {
          return (block as Record<string, unknown>).text as string;
        }
        return "";
      })
      .join("");
  } else if (content && typeof content === "object") {
    const maybeText = (content as Record<string, unknown>).text;
    if (typeof maybeText === "string") {
      text = maybeText;
    }
  } else if (typeof payload.text === "string") {
    text = payload.text;
  }

  const usage =
    payload.usage && typeof payload.usage === "object"
      ? (payload.usage as Record<string, unknown>)
      : undefined;
  const stopReason =
    typeof payload.stopReason === "string" ? payload.stopReason : undefined;

  return {
    text,
    model: typeof payload.model === "string" && payload.model ? payload.model : "anna-host-llm",
    totalTokens:
      typeof usage?.totalTokens === "number" ? usage.totalTokens : undefined,
    reasoningTokens:
      typeof usage?.reasoningTokens === "number"
        ? usage.reasoningTokens
        : undefined,
    truncated: stopReason === "maxTokens",
    stopReason,
  };
}

/**
 * Low-level Anna Host LLM caller.
 * - Strictly routes through Anna Host SDK (`anna.llm.complete` / `anna.llm.stream`).
 * - Never embeds external provider URLs or API keys.
 * - Explicitly sets `thinking: false` for deterministic JSON generation so reasoning tokens
 *   do not silently consume `maxTokens` (per Anna Host API §3.2b).
 * - Uses direct sync `anna.llm.complete` when no live stream callback is required and
 *   `maxTokens <= 8192` (highest reliability; SDK >= 0.17 auto-upgrades > 8192 to stream).
 * - Properly handles `event === "error"` frames in `llm.stream` and falls back to `llm.complete`.
 */
async function invokeAnnaHostLlm(
  request: AnnaLlmRequest,
  onStreamChunk?: (accumulatedText: string) => void
): Promise<RawLlmInvocationResult> {
  const conn = await connectAnnaRuntime();
  const anna = conn.runtime;

  if (!anna || !anna.llm) {
    throw new Error(
      "未检测到 Anna 宿主运行时。真实 AI 调用必须在 Anna 平台窗口或 `anna-app dev --llm real` 中运行；如需本地零额度调试，请设置 `VITE_USE_MOCK=true`。"
    );
  }

  const startedAt = performance.now();
  const payload: AnnaLlmRequest = {
    thinking: false,
    temperature: 0.4,
    ...request,
  };

  const shouldUseExplicitStream =
    Boolean(onStreamChunk) && typeof anna.llm.stream === "function";

  if (shouldUseExplicitStream && anna.llm.stream) {
    try {
      let accumulated = "";
      let model = "anna-host-llm";
      let totalTokens: number | undefined;
      let truncated = false;
      let sawComplete = false;

      const stream = anna.llm.stream(payload, { timeoutMs: 180_000 });
      for await (const frame of stream) {
        if (!frame || typeof frame !== "object") continue;
        if (frame.event === "error") {
          const streamErr = new Error(
            frame.message || `Anna 宿主模型流式调用失败 (${String(frame.code ?? "error")})`
          ) as AnnaHostRpcError;
          if (frame.code != null) streamErr.code = frame.code;
          throw streamErr;
        }
        if (frame.event === "model_token" && frame.text) {
          accumulated += frame.text;
          onStreamChunk?.(accumulated);
        } else if (frame.event === "complete") {
          sawComplete = true;
          if (frame.model) model = frame.model;
          if (frame.usage?.totalTokens != null) {
            totalTokens = frame.usage.totalTokens;
          }
          if (frame.stopReason === "maxTokens") {
            truncated = true;
          }
          if (!accumulated && frame.content?.text) {
            accumulated = frame.content.text;
          }
        }
      }

      if (sawComplete && accumulated.trim()) {
        return {
          text: accumulated,
          model,
          latencyMs: Math.round(performance.now() - startedAt),
          totalTokens,
          truncated,
        };
      }
      // Stream ended without complete frame or with empty text → fall back to sync `llm.complete`
    } catch (err) {
      const rpcErr = err as AnnaHostRpcError | undefined;
      const code = String(rpcErr?.data?.errorCode ?? rpcErr?.code ?? "");
      const isFatalBusinessError =
        code === "APP_QUOTA_EXCEEDED" ||
        code === "quota_exceeded" ||
        code === "APP_NOT_GRANTED" ||
        code === "llm_disabled";

      if (isFatalBusinessError) {
        throw formatAnnaLlmError(err);
      }
      // Transport / stream-unsupported error → fall back to `anna.llm.complete`
    }
  }

  // Primary direct completion path (`anna.llm.complete` sync <= 8192, auto-stream > 8192 in SDK >= 0.17)
  const runComplete = async (maxTokens: number): Promise<RawLlmInvocationResult> => {
    const res = await anna.llm.complete(
      { ...payload, maxTokens },
      { timeoutMs: 180_000 }
    );
    const parsed = extractTextFromCompleteResponse(res);
    if (parsed.text) {
      onStreamChunk?.(parsed.text);
    }
    return {
      text: parsed.text,
      model: parsed.model,
      latencyMs: Math.round(performance.now() - startedAt),
      totalTokens: parsed.totalTokens,
      truncated: parsed.truncated,
    };
  };

  try {
    const initialCap = payload.maxTokens ?? 4096;
    const first = await runComplete(initialCap);

    // Retry once with higher budget if a mandatory-thinking model exhausted maxTokens before emitting text
    if (!first.text.trim() && first.truncated && initialCap < 8192) {
      const retry = await runComplete(8192);
      if (retry.text.trim()) return retry;
    }

    if (!first.text.trim()) {
      throw new Error(
        `Anna 宿主模型返回内容为空（model: ${first.model}${first.truncated ? ", stopReason: maxTokens" : ""}），请检查 Anna 默认模型配置或稍后重试。`
      );
    }

    return first;
  } catch (err) {
    throw formatAnnaLlmError(err);
  }
}

function normalizeOutline(
  raw: Partial<PresentationOutline>,
  req: OutlineRequest
): PresentationOutline {
  const rawItems = Array.isArray(raw.items) ? raw.items : [];
  const defaultLayouts: SlideLayout[] = [
    "cover",
    "bullets",
    "metrics",
    "two-column",
    "timeline",
    "closing",
  ];

  const items: OutlineItem[] = rawItems.map((item, idx) => {
    const fallbackLayout =
      idx === 0
        ? "cover"
        : idx === rawItems.length - 1
          ? "closing"
          : defaultLayouts[idx % defaultLayouts.length];

    return {
      id: item?.id || `outline-${idx + 1}`,
      title: String(item?.title || `第 ${idx + 1} 页`).trim(),
      layout: normalizeLayout(item?.layout, fallbackLayout),
      summary: String(item?.summary || "").trim(),
      keyPoints: Array.isArray(item?.keyPoints)
        ? item.keyPoints.map((p) => String(p).trim()).filter(Boolean)
        : [],
    };
  });

  if (items.length === 0) {
    throw new Error("模型生成的大纲缺少页面列表，请重试。");
  }

  return {
    topic: req.topic,
    title: String(raw.title || req.topic).trim(),
    subtitle: String(
      raw.subtitle || `${req.audience} · ${req.style}`
    ).trim(),
    audience: req.audience,
    style: req.style,
    items,
  };
}

function normalizeDeck(
  raw: Partial<SlideDeck>,
  outline: PresentationOutline,
  themeId: DeckThemeId
): SlideDeck {
  const rawSlides = Array.isArray(raw.slides) ? raw.slides : [];
  const slides: Slide[] = rawSlides.map((s, idx) => {
    const outlineFallback = outline.items[idx];
    const layout = normalizeLayout(
      s?.layout,
      outlineFallback?.layout ?? (idx === 0 ? "cover" : "bullets")
    );

    const slide: Slide = {
      id: s?.id || `slide-${idx + 1}`,
      layout,
      eyebrow: s?.eyebrow ? String(s.eyebrow).trim() : `0${idx + 1}`,
      title: String(s?.title || outlineFallback?.title || `第 ${idx + 1} 页`).trim(),
      subtitle: s?.subtitle ? String(s.subtitle).trim() : undefined,
      highlight: s?.highlight ? String(s.highlight).trim() : undefined,
      notes: s?.notes ? String(s.notes).trim() : undefined,
    };

    if (Array.isArray(s?.bullets) && s.bullets.length > 0) {
      slide.bullets = s.bullets.map((b) => String(b).trim()).filter(Boolean);
    }

    if (Array.isArray(s?.columns) && s.columns.length >= 2) {
      slide.columns = [
        {
          heading: String(s.columns[0]?.heading || "维度一").trim(),
          points: Array.isArray(s.columns[0]?.points)
            ? s.columns[0].points.map((p) => String(p).trim()).filter(Boolean)
            : [],
        },
        {
          heading: String(s.columns[1]?.heading || "维度二").trim(),
          points: Array.isArray(s.columns[1]?.points)
            ? s.columns[1].points.map((p) => String(p).trim()).filter(Boolean)
            : [],
        },
      ];
    }

    if (Array.isArray(s?.metrics) && s.metrics.length > 0) {
      slide.metrics = s.metrics.slice(0, 4).map((m) => ({
        label: String(m?.label || "核心指标").trim(),
        value: String(m?.value || "--").trim(),
        delta: m?.delta ? String(m.delta).trim() : undefined,
        description: m?.description ? String(m.description).trim() : undefined,
      }));
    }

    if (Array.isArray(s?.timeline) && s.timeline.length > 0) {
      slide.timeline = s.timeline.slice(0, 4).map((t, tIdx) => ({
        phase: String(t?.phase || `阶段 ${tIdx + 1}`).trim(),
        title: String(t?.title || "关键里程碑").trim(),
        detail: String(t?.detail || "").trim(),
      }));
    }

    // Ensure every layout has renderable content
    if (layout === "bullets" && (!slide.bullets || slide.bullets.length === 0)) {
      slide.bullets = outlineFallback?.keyPoints.length
        ? outlineFallback.keyPoints
        : ["请在此补充本页核心观点"];
    }

    return slide;
  });

  if (slides.length === 0) {
    throw new Error("模型未生成任何幻灯片页面，请重试。");
  }

  return {
    title: String(raw.title || outline.title).trim(),
    subtitle: String(raw.subtitle || outline.subtitle).trim(),
    themeId,
    author: raw.author ? String(raw.author).trim() : "Anna AI PPT Studio",
    slides,
  };
}

/**
 * Step 1: Generate an editable presentation outline from topic + audience + style.
 */
export async function generateOutline(
  req: OutlineRequest,
  onStreamProgress?: (previewText: string) => void
): Promise<OutlineResponse> {
  const startedAt = performance.now();

  if (IS_MOCK_MODE) {
    onStreamProgress?.("Mock 模式：正在生成 6 页结构化大纲 JSON...");
    await delay(450);
    const outline = buildMockOutline(req);
    const meta: LlmCallMeta = {
      source: "mock",
      model: "mock-outline-6p",
      latencyMs: Math.round(performance.now() - startedAt),
      totalTokens: 0,
    };
    return { outline, meta };
  }

  const systemPrompt = [
    "你是一名资深的演示文稿架构师与内容策划专家。",
    "请严格只输出合法的 JSON 对象，不要输出任何额外说明或 Markdown 以外的文字。",
    "输出 JSON Schema：",
    `{
  "title": "演示主标题（简洁有力，18字以内）",
  "subtitle": "副标题（25字以内）",
  "items": [
    {
      "id": "outline-1",
      "title": "单页标题",
      "layout": "cover | bullets | metrics | two-column | timeline | closing",
      "summary": "该页核心信息摘要（30字以内）",
      "keyPoints": ["要点1", "要点2", "要点3"]
    }
  ]
}`,
    "要求：第一页必须是 cover，最后一页必须是 closing，中间页合理搭配 bullets / metrics / two-column / timeline 以保证视觉节奏丰富。",
  ].join("\n");

  const userPrompt = [
    `主题：${req.topic}`,
    `目标受众：${req.audience}`,
    `表达风格：${req.style}`,
    `期望总页数：${req.slideCount} 页`,
    "请输出完整的中文大纲 JSON。",
  ].join("\n");

  const raw = await invokeAnnaHostLlm(
    {
      systemPrompt,
      messages: [{ role: "user", content: { type: "text", text: userPrompt } }],
      maxTokens: 4096,
      temperature: 0.5,
    },
    onStreamProgress
  );

  const parsed = extractJsonFromLlmText<Partial<PresentationOutline>>(raw.text);
  const outline = normalizeOutline(parsed, req);

  return {
    outline,
    meta: {
      source: "anna-host",
      model: raw.model,
      latencyMs: raw.latencyMs,
      totalTokens: raw.totalTokens,
      truncated: raw.truncated,
    },
  };
}

/**
 * Step 2: Expand the user-edited outline into a full structured Slide Deck JSON.
 */
export async function generateDeckFromOutline(
  req: DeckGenerateRequest,
  onStreamProgress?: (previewText: string) => void
): Promise<DeckResponse> {
  const startedAt = performance.now();

  if (IS_MOCK_MODE) {
    onStreamProgress?.("Mock 模式：正在返回 6 页结构化幻灯片 JSON...");
    await delay(550);
    const deck = buildMockDeck(req.outline, req.themeId);
    const meta: LlmCallMeta = {
      source: "mock",
      model: "mock-deck-6p",
      latencyMs: Math.round(performance.now() - startedAt),
      totalTokens: 0,
    };
    return { deck, meta };
  }

  const systemPrompt = [
    "你是一名顶级咨询公司演示文稿设计师，负责将大纲扩写为可直接渲染并导出为 .pptx 的结构化幻灯片 JSON。",
    "请严格只输出合法的 JSON 对象，不要包含注释或多余解释。",
    "必须为每个页面提供对应 layout 所需的字段：",
    "- cover: title, subtitle, eyebrow, highlight, notes",
    "- bullets: title, subtitle, eyebrow, bullets (3-5条精炼要点，每条不超过32字), highlight, notes",
    "- metrics: title, subtitle, eyebrow, metrics (3-4项，每项含 label, value, delta, description), highlight, notes",
    "- two-column: title, subtitle, eyebrow, columns (长度为2的数组，每项含 heading 与 3-4条 points), highlight, notes",
    "- timeline: title, subtitle, eyebrow, timeline (3-4个阶段，每项含 phase, title, detail), highlight, notes",
    "- closing: title, subtitle, eyebrow, bullets (2-3条行动项), highlight, notes",
    "JSON 顶层结构：{ \"title\": string, \"subtitle\": string, \"author\": string, \"slides\": Slide[] }",
  ].join("\n");

  const userPrompt = [
    "请严格基于以下已确认的大纲生成完整幻灯片 JSON：",
    JSON.stringify(req.outline, null, 2),
  ].join("\n\n");

  const raw = await invokeAnnaHostLlm(
    {
      systemPrompt,
      messages: [{ role: "user", content: { type: "text", text: userPrompt } }],
      maxTokens: 8192,
      temperature: 0.4,
    },
    onStreamProgress
  );

  const parsed = extractJsonFromLlmText<Partial<SlideDeck>>(raw.text);
  const deck = normalizeDeck(parsed, req.outline, req.themeId);

  return {
    deck,
    meta: {
      source: "anna-host",
      model: raw.model,
      latencyMs: raw.latencyMs,
      totalTokens: raw.totalTokens,
      truncated: raw.truncated,
    },
  };
}

/**
 * Bonus in Studio: Refine a single slide using Anna Host LLM (or Mock mode).
 */
export async function refineSlideWithAI(
  req: SlideRefineRequest
): Promise<SlideRefineResponse> {
  const startedAt = performance.now();

  if (IS_MOCK_MODE) {
    await delay(400);
    return {
      slide: buildMockRefinedSlide(req.slide, req.instruction),
      meta: {
        source: "mock",
        model: "mock-refine",
        latencyMs: Math.round(performance.now() - startedAt),
        totalTokens: 0,
      },
    };
  }

  const systemPrompt = [
    "你是一名专业 PPT 文案润色助手。请根据用户修改意见优化给定的单页幻灯片 JSON。",
    "保持原有的 id 和 layout 结构不变，只返回优化后的单个 Slide JSON 对象，不要输出任何额外文字。",
  ].join("\n");

  const userPrompt = [
    `演示文稿标题：${req.deckTitle}`,
    `润色指令：${req.instruction}`,
    "当前页面 JSON：",
    JSON.stringify(req.slide, null, 2),
  ].join("\n\n");

  const raw = await invokeAnnaHostLlm({
    systemPrompt,
    messages: [{ role: "user", content: { type: "text", text: userPrompt } }],
    maxTokens: 2048,
    temperature: 0.5,
  });

  const parsed = extractJsonFromLlmText<Partial<Slide>>(raw.text);
  const refined: Slide = {
    ...req.slide,
    ...parsed,
    id: req.slide.id,
    layout: normalizeLayout(parsed.layout, req.slide.layout),
  };

  return {
    slide: refined,
    meta: {
      source: "anna-host",
      model: raw.model,
      latencyMs: raw.latencyMs,
      totalTokens: raw.totalTokens,
      truncated: raw.truncated,
    },
  };
}

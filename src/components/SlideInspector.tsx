import { useEffect, useState } from "react";
import {
  BarChart3,
  Check,
  Code2,
  Columns2,
  Copy,
  Flag,
  GitCommitHorizontal,
  LayoutTemplate,
  ListChecks,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import { LAYOUT_LABELS, THEME_LIST } from "../constants/themes";
import type {
  DeckThemeId,
  Slide,
  SlideDeck,
  SlideLayout,
} from "../types/slide";
import { ThemeThumbnail } from "./ThemeThumbnail";

interface SlideInspectorProps {
  deck: SlideDeck;
  slide: Slide;
  isRefining: boolean;
  onUpdateSlide: (nextSlide: Slide) => void;
  onChangeTheme: (themeId: DeckThemeId) => void;
  onApplyRawDeck: (nextDeck: SlideDeck) => void;
  onRefineSlide: (instruction: string) => Promise<void>;
}

type InspectorTab = "edit" | "theme" | "json";

const LAYOUT_ITEMS: Array<{ id: SlideLayout; icon: typeof ListChecks }> = [
  { id: "cover", icon: LayoutTemplate },
  { id: "bullets", icon: ListChecks },
  { id: "metrics", icon: BarChart3 },
  { id: "two-column", icon: Columns2 },
  { id: "timeline", icon: GitCommitHorizontal },
  { id: "closing", icon: Flag },
];

export function SlideInspector({
  deck,
  slide,
  isRefining,
  onUpdateSlide,
  onChangeTheme,
  onApplyRawDeck,
  onRefineSlide,
}: SlideInspectorProps) {
  const [tab, setTab] = useState<InspectorTab>("edit");
  const [refinePrompt, setRefinePrompt] = useState("");
  const [jsonText, setJsonText] = useState("");
  const [jsonError, setJsonError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (tab === "json") {
      setJsonText(JSON.stringify(deck, null, 2));
      setJsonError(null);
    }
  }, [tab, deck]);

  const handleLayoutChange = (nextLayout: SlideLayout) => {
    const next: Slide = { ...slide, layout: nextLayout };
    if (nextLayout === "bullets" || nextLayout === "closing") {
      if (!next.bullets || next.bullets.length === 0) {
        next.bullets = ["补充要点 1", "补充要点 2", "补充要点 3"];
      }
    } else if (nextLayout === "metrics") {
      if (!next.metrics || next.metrics.length === 0) {
        next.metrics = [
          { label: "核心指标 A", value: "+45%", delta: "环比增长", description: "简要说明" },
          { label: "核心指标 B", value: "99.9%", delta: "稳定性", description: "简要说明" },
          { label: "核心指标 C", value: "-60%", delta: "效率提升", description: "简要说明" },
        ];
      }
    } else if (nextLayout === "two-column") {
      if (!next.columns || next.columns.length < 2) {
        next.columns = [
          { heading: "方案 A", points: ["要点 1", "要点 2", "要点 3"] },
          { heading: "方案 B", points: ["优势 1", "优势 2", "优势 3"] },
        ];
      }
    } else if (nextLayout === "timeline") {
      if (!next.timeline || next.timeline.length === 0) {
        next.timeline = [
          { phase: "阶段 1", title: "启动", detail: "明确目标与里程碑" },
          { phase: "阶段 2", title: "推进", detail: "完成核心交付" },
          { phase: "阶段 3", title: "落地", detail: "全面推广复盘" },
        ];
      }
    }
    onUpdateSlide(next);
  };

  const handleRefineSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!refinePrompt.trim() || isRefining) return;
    await onRefineSlide(refinePrompt.trim());
    setRefinePrompt("");
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(deck, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignored
    }
  };

  const handleApplyJson = () => {
    try {
      const parsed = JSON.parse(jsonText) as SlideDeck;
      if (!parsed || !Array.isArray(parsed.slides) || parsed.slides.length === 0) {
        setJsonError("JSON 需包含非空 slides 数组");
        return;
      }
      setJsonError(null);
      onApplyRawDeck(parsed);
    } catch (err) {
      setJsonError(err instanceof Error ? err.message : "JSON 语法错误");
    }
  };

  return (
    <aside className="flex w-full shrink-0 flex-col border-t border-[#E4E4E7] bg-white dark:border-[#27272A] dark:bg-[#18181B] lg:w-80 lg:border-l lg:border-t-0 xl:w-[336px]">
      {/* Header tabs */}
      <div className="flex items-center justify-between gap-2 border-b border-[#E4E4E7] px-3 py-2 dark:border-[#27272A]">
        <div className="flex flex-1 gap-1 rounded-lg bg-[#F4F4F5] p-1 dark:bg-[#09090B]">
          <button
            type="button"
            onClick={() => setTab("edit")}
            className={`flex-1 rounded-lg py-1 text-xs font-medium transition-colors ${
              tab === "edit"
                ? "bg-white text-[#09090B] shadow-subtle dark:bg-[#18181B] dark:text-[#FAFAFA]"
                : "text-[#71717A] hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:text-[#FAFAFA]"
            }`}
          >
            编辑
          </button>
          <button
            type="button"
            onClick={() => setTab("theme")}
            className={`flex-1 rounded-lg py-1 text-xs font-medium transition-colors ${
              tab === "theme"
                ? "bg-white text-[#09090B] shadow-subtle dark:bg-[#18181B] dark:text-[#FAFAFA]"
                : "text-[#71717A] hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:text-[#FAFAFA]"
            }`}
          >
            主题
          </button>
        </div>

        <button
          type="button"
          onClick={() => setTab(tab === "json" ? "edit" : "json")}
          title="查看 / 编辑 JSON"
          className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors ${
            tab === "json"
              ? "border-[#18181B] bg-[#18181B] text-white dark:border-[#FAFAFA] dark:bg-[#FAFAFA] dark:text-[#09090B]"
              : "border-transparent text-[#71717A] hover:bg-[#F4F4F5] hover:text-[#09090B] dark:hover:bg-[#27272A] dark:hover:text-[#FAFAFA]"
          }`}
        >
          <Code2 className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-4">
        {tab === "edit" && (
          <div className="space-y-4">
            {/* Clean AI Refine Bar */}
            <form
              onSubmit={handleRefineSubmit}
              className="flex items-center gap-1.5 rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-1 pl-2.5 transition-colors focus-within:border-[#D4D4D8] focus-within:bg-white dark:border-[#27272A] dark:bg-[#09090B]"
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#71717A]" />
              <input
                type="text"
                value={refinePrompt}
                onChange={(e) => setRefinePrompt(e.target.value)}
                placeholder="让 AI 润色当前页..."
                className="min-w-0 flex-1 bg-transparent py-1 text-xs text-[#09090B] placeholder:text-[#71717A] outline-none dark:text-[#FAFAFA]"
              />
              <button
                type="submit"
                disabled={!refinePrompt.trim() || isRefining}
                className="inline-flex h-7 shrink-0 items-center justify-center rounded-lg bg-[#18181B] px-2.5 text-xs font-medium text-white transition-colors hover:bg-[#27272A] disabled:opacity-40 dark:bg-[#FAFAFA] dark:text-[#09090B]"
              >
                {isRefining ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  "优化"
                )}
              </button>
            </form>

            {/* Layout grid */}
            <div className="grid grid-cols-3 gap-2">
              {LAYOUT_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = slide.layout === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleLayoutChange(item.id)}
                    className={`flex flex-col items-center gap-1 rounded-lg border py-2 text-[11px] font-medium transition-colors ${
                      active
                        ? "border-[#18181B] bg-[#18181B] text-white dark:border-[#FAFAFA] dark:bg-[#FAFAFA] dark:text-[#09090B]"
                        : "border-[#E4E4E7] bg-white text-[#52525B] hover:border-[#D4D4D8] hover:bg-[#FAFAFA] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#A1A1AA] dark:hover:bg-[#27272A]"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{LAYOUT_LABELS[item.id]}</span>
                  </button>
                );
              })}
            </div>

            {/* Title & Subtitle */}
            <div className="space-y-2 border-t border-[#E4E4E7] pt-4 dark:border-[#27272A]">
              <input
                type="text"
                value={slide.title}
                onChange={(e) =>
                  onUpdateSlide({ ...slide, title: e.target.value })
                }
                placeholder="标题"
                className="w-full rounded-xl border border-[#E4E4E7] bg-white px-3 py-2 text-sm font-semibold text-[#09090B] outline-none transition-colors focus:border-[#D4D4D8] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#FAFAFA]"
              />
              <input
                type="text"
                value={slide.subtitle ?? ""}
                onChange={(e) =>
                  onUpdateSlide({ ...slide, subtitle: e.target.value })
                }
                placeholder="副标题"
                className="w-full rounded-xl border border-[#E4E4E7] bg-white px-3 py-2 text-xs text-[#52525B] outline-none transition-colors focus:border-[#D4D4D8] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]"
              />
            </div>

            {/* Layout-specific editors */}
            {(slide.layout === "bullets" || slide.layout === "closing") && (
              <div className="space-y-2 border-t border-[#E4E4E7] pt-4 dark:border-[#27272A]">
                {(slide.bullets ?? []).map((b, i) => (
                  <div key={i} className="group flex items-start gap-1.5">
                    <textarea
                      rows={2}
                      value={b}
                      onChange={(e) => {
                        const next = [...(slide.bullets ?? [])];
                        next[i] = e.target.value;
                        onUpdateSlide({ ...slide, bullets: next });
                      }}
                      className="flex-1 resize-none rounded-xl border border-[#E4E4E7] bg-white px-3 py-2 text-xs leading-relaxed text-[#09090B] outline-none transition-colors focus:border-[#D4D4D8] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#FAFAFA]"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateSlide({
                          ...slide,
                          bullets: (slide.bullets ?? []).filter((_, idx) => idx !== i),
                        })
                      }
                      className="mt-2 rounded-lg p-1 text-[#A1A1AA] opacity-0 transition-opacity hover:text-rose-600 group-hover:opacity-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSlide({
                      ...slide,
                      bullets: [...(slide.bullets ?? []), "新要点"],
                    })
                  }
                  className="inline-flex items-center gap-1 px-1 text-xs font-medium text-[#71717A] transition-colors hover:text-[#09090B] dark:hover:text-[#FAFAFA]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  添加要点
                </button>
              </div>
            )}

            {slide.layout === "metrics" && (
              <div className="space-y-2 border-t border-[#E4E4E7] pt-4 dark:border-[#27272A]">
                {(slide.metrics ?? []).map((m, i) => (
                  <div
                    key={i}
                    className="space-y-1.5 rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-2.5 dark:border-[#27272A] dark:bg-[#09090B]"
                  >
                    <div className="grid grid-cols-2 gap-1.5">
                      <input
                        type="text"
                        value={m.label}
                        placeholder="指标"
                        onChange={(e) => {
                          const next = [...(slide.metrics ?? [])];
                          next[i] = { ...m, label: e.target.value };
                          onUpdateSlide({ ...slide, metrics: next });
                        }}
                        className="rounded-lg border border-[#E4E4E7] bg-white px-2.5 py-1 text-xs outline-none dark:border-[#27272A] dark:bg-[#18181B]"
                      />
                      <input
                        type="text"
                        value={m.value}
                        placeholder="数值"
                        onChange={(e) => {
                          const next = [...(slide.metrics ?? [])];
                          next[i] = { ...m, value: e.target.value };
                          onUpdateSlide({ ...slide, metrics: next });
                        }}
                        className="rounded-lg border border-[#E4E4E7] bg-white px-2.5 py-1 text-xs font-semibold outline-none dark:border-[#27272A] dark:bg-[#18181B]"
                      />
                    </div>
                    <input
                      type="text"
                      value={m.description ?? ""}
                      placeholder="说明"
                      onChange={(e) => {
                        const next = [...(slide.metrics ?? [])];
                        next[i] = { ...m, description: e.target.value };
                        onUpdateSlide({ ...slide, metrics: next });
                      }}
                      className="w-full rounded-lg border border-[#E4E4E7] bg-white px-2.5 py-1 text-xs text-[#52525B] outline-none dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#A1A1AA]"
                    />
                  </div>
                ))}
              </div>
            )}

            {slide.layout === "two-column" && slide.columns && (
              <div className="space-y-2 border-t border-[#E4E4E7] pt-4 dark:border-[#27272A]">
                {slide.columns.map((col, colIdx) => (
                  <div
                    key={colIdx}
                    className="space-y-1.5 rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-2.5 dark:border-[#27272A] dark:bg-[#09090B]"
                  >
                    <input
                      type="text"
                      value={col.heading}
                      onChange={(e) => {
                        const nextCols: [typeof col, typeof col] = [
                          { ...slide.columns![0] },
                          { ...slide.columns![1] },
                        ];
                        nextCols[colIdx].heading = e.target.value;
                        onUpdateSlide({ ...slide, columns: nextCols });
                      }}
                      className="w-full rounded-lg border border-[#E4E4E7] bg-white px-2.5 py-1 text-xs font-semibold outline-none dark:border-[#27272A] dark:bg-[#18181B]"
                    />
                    <textarea
                      rows={4}
                      value={col.points.join("\n")}
                      onChange={(e) => {
                        const nextCols: [typeof col, typeof col] = [
                          { ...slide.columns![0] },
                          { ...slide.columns![1] },
                        ];
                        nextCols[colIdx].points = e.target.value
                          .split("\n")
                          .map((s) => s.trim())
                          .filter(Boolean);
                        onUpdateSlide({ ...slide, columns: nextCols });
                      }}
                      className="w-full resize-none rounded-lg border border-[#E4E4E7] bg-white px-2.5 py-1 text-xs leading-relaxed outline-none dark:border-[#27272A] dark:bg-[#18181B]"
                    />
                  </div>
                ))}
              </div>
            )}

            {slide.layout === "timeline" && (
              <div className="space-y-2 border-t border-[#E4E4E7] pt-4 dark:border-[#27272A]">
                {(slide.timeline ?? []).map((st, i) => (
                  <div
                    key={i}
                    className="space-y-1.5 rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-2.5 dark:border-[#27272A] dark:bg-[#09090B]"
                  >
                    <div className="grid grid-cols-2 gap-1.5">
                      <input
                        type="text"
                        value={st.phase}
                        onChange={(e) => {
                          const next = [...(slide.timeline ?? [])];
                          next[i] = { ...st, phase: e.target.value };
                          onUpdateSlide({ ...slide, timeline: next });
                        }}
                        className="rounded-lg border border-[#E4E4E7] bg-white px-2.5 py-1 text-xs outline-none dark:border-[#27272A] dark:bg-[#18181B]"
                      />
                      <input
                        type="text"
                        value={st.title}
                        onChange={(e) => {
                          const next = [...(slide.timeline ?? [])];
                          next[i] = { ...st, title: e.target.value };
                          onUpdateSlide({ ...slide, timeline: next });
                        }}
                        className="rounded-lg border border-[#E4E4E7] bg-white px-2.5 py-1 text-xs font-semibold outline-none dark:border-[#27272A] dark:bg-[#18181B]"
                      />
                    </div>
                    <input
                      type="text"
                      value={st.detail}
                      onChange={(e) => {
                        const next = [...(slide.timeline ?? [])];
                        next[i] = { ...st, detail: e.target.value };
                        onUpdateSlide({ ...slide, timeline: next });
                      }}
                      className="w-full rounded-lg border border-[#E4E4E7] bg-white px-2.5 py-1 text-xs text-[#52525B] outline-none dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#A1A1AA]"
                    />
                  </div>
                ))}
              </div>
            )}

            {/* Highlight */}
            <div className="border-t border-[#E4E4E7] pt-4 dark:border-[#27272A]">
              <input
                type="text"
                value={slide.highlight ?? ""}
                onChange={(e) =>
                  onUpdateSlide({ ...slide, highlight: e.target.value })
                }
                placeholder="底部总结（可选）"
                className="w-full rounded-xl border border-[#E4E4E7] bg-white px-3 py-2 text-xs text-[#52525B] outline-none transition-colors focus:border-[#D4D4D8] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]"
              />
            </div>
          </div>
        )}

        {tab === "theme" && (
          <div className="grid grid-cols-2 gap-3 pt-1">
            {THEME_LIST.map((theme) => (
              <ThemeThumbnail
                key={theme.id}
                theme={theme}
                selected={deck.themeId === theme.id}
                onSelect={() => onChangeTheme(theme.id)}
              />
            ))}
          </div>
        )}

        {tab === "json" && (
          <div className="flex h-full flex-col space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-[#71717A]">
                deck.json
              </span>
              <button
                type="button"
                onClick={handleCopyJson}
                className="inline-flex items-center gap-1 rounded-lg border border-[#E4E4E7] bg-white px-2.5 py-1 text-xs font-medium text-[#52525B] hover:bg-[#F4F4F5] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]"
              >
                {copied ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-600" />
                    已复制
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    复制
                  </>
                )}
              </button>
            </div>

            <textarea
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              spellCheck={false}
              className="min-h-[340px] flex-1 resize-none rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-3 font-mono text-[11px] leading-relaxed text-[#09090B] outline-none dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#FAFAFA]"
            />

            {jsonError && (
              <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300">
                {jsonError}
              </p>
            )}

            <button
              type="button"
              onClick={handleApplyJson}
              className="w-full rounded-lg bg-[#18181B] py-2 text-xs font-medium text-white transition-colors hover:bg-[#27272A] dark:bg-[#FAFAFA] dark:text-[#09090B] dark:hover:bg-[#E4E4E7]"
            >
              应用修改
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}

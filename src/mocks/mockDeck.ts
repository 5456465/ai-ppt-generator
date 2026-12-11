import type {
  DeckThemeId,
  OutlineItem,
  OutlineRequest,
  PresentationOutline,
  Slide,
  SlideDeck,
  SlideLayout,
} from "../types/slide";

/**
 * Default 6-page structured slide deck JSON used in VITE_USE_MOCK=true mode
 * for zero-quota local development and debugging.
 */
export const MOCK_SIX_PAGE_DECK_JSON: SlideDeck = {
  title: "2026 企业级 AI Agent 落地路线图与 ROI 评估",
  subtitle: "从单点效率工具到全链路智能协作的演进蓝图",
  themeId: "obsidian-gold",
  author: "Anna AI PPT Studio (Mock)",
  slides: [
    {
      id: "slide-1",
      layout: "cover",
      eyebrow: "EXECUTIVE BRIEFING · 2026",
      title: "2026 企业级 AI Agent 落地路线图",
      subtitle: "纯前端应用架构 × 平台宿主 AI 能力 × 可量化业务 ROI",
      highlight: "面向企业 CTO 与业务负责人 · 6 页精炼决策简报",
      notes:
        "开场说明本次汇报聚焦三个核心问题：为什么现在是企业落地 AI Agent 的拐点、如何低风险分阶段推进，以及 6 个月内的可量化收益。",
    },
    {
      id: "slide-2",
      layout: "bullets",
      eyebrow: "02 · 背景与核心痛点",
      title: "企业规模化采用 AI 的三大现实瓶颈",
      subtitle: "脱离业务流程的孤立聊天框难以转化为持续生产力",
      bullets: [
        "系统割裂：员工在聊天工具、文档与业务后台之间高频切换，上下文严重流失",
        "安全与合规顾虑：各部门自行申请外部 API Key，密钥泄漏与成本失控风险高",
        "交付成本偏高：传统方案需独立维护前后端与鉴权服务，试错周期动辄数月",
        "体验断层：纯文本输出无法直接进入编辑、审批与导出等最后一公里动作",
      ],
      highlight: "核心洞察：将 AI 能力嵌入标准化宿主平台，以轻量自定义 UI 直达业务交付。",
      notes:
        "重点强调第二点：通过 Anna 平台宿主统一代理 LLM 路由与额度结算，业务团队无需硬编码 API Key，合规审查一步到位。",
    },
    {
      id: "slide-3",
      layout: "metrics",
      eyebrow: "03 · 试点业务价值",
      title: "首批 3 个高频场景试点 ROI 表现",
      subtitle: "基于内部 120 人团队连续 8 周实测数据统计",
      metrics: [
        {
          label: "方案撰写周期",
          value: "-68%",
          delta: "4.5h → 1.4h",
          description: "大纲先审后写，大幅降低返工率",
        },
        {
          label: "应用研发成本",
          value: "-75%",
          delta: "0 独立后端",
          description: "纯前端 SPA + 宿主 AI 能力即装即用",
        },
        {
          label: "团队周活采纳率",
          value: "84%",
          delta: "+39% vs 聊天框",
          description: "所见即所得微调与一键导出显著提升留存",
        },
        {
          label: "单次交付成本",
          value: "¥0.42",
          delta: "统一 CU 计量",
          description: "按实际 Token 透明扣费，杜绝闲置算力",
        },
      ],
      highlight: "结论：在文档/演示文稿生成场景，预计 2.5 个月即可收回全部前期投入。",
      notes:
        "展示数据时重点指出：采用纯前端架构配合平台宿主能力，不仅节省研发人力，也让运维和密钥管理成本趋近于零。",
    },
    {
      id: "slide-4",
      layout: "two-column",
      eyebrow: "04 · 架构方案对比",
      title: "传统自建 AI 应用 vs Anna App 宿主架构",
      subtitle: "架构减法带来更高的安全性与更短的上线路径",
      columns: [
        {
          heading: "传统独立全栈方案",
          points: [
            "需自建后端转发服务、用户鉴权与计费系统",
            "各项目分散管理外部大模型 API Key，安全审计复杂",
            "模型升级或切换供应商需要修改代码并重新发布",
            "本地开发依赖真实额度，联调与 UI 调试成本高",
          ],
        },
        {
          heading: "Anna App 纯前端架构（推荐）",
          points: [
            "React + Tailwind + PptxGenJS 静态包，零后端运维",
            "统一调用 anna.llm.stream / complete，无硬编码 Key",
            "由平台宿主统一处理模型偏好、配额校验与流式分发",
            "内置 VITE_USE_MOCK 开关，零额度离线完成界面与导出调试",
          ],
        },
      ],
      highlight: "架构原则：前端聚焦交互体验与文件生成，AI 调度与安全边界完全交给宿主平台。",
      notes:
        "向技术评审团队说明：所有敏感凭据都保留在 Anna 宿主侧，iframe 内仅通过 postMessage RPC 通信。",
    },
    {
      id: "slide-5",
      layout: "timeline",
      eyebrow: "05 · 分阶段落地路线",
      title: "12 周从原型验证到全员推广路线图",
      subtitle: "小步快跑、以可验证交付物驱动每阶段验收",
      timeline: [
        {
          phase: "Phase 1 · W1-W3",
          title: "骨架搭建与 Mock 联调",
          detail: "完成两步流交互、6 类版式预览与 PptxGenJS 本地导出验证",
        },
        {
          phase: "Phase 2 · W4-W6",
          title: "接入 Anna 宿主 AI",
          detail: "通过 anna-app dev --llm real 联调流式生成与异常降级策略",
        },
        {
          phase: "Phase 3 · W7-W9",
          title: "种子团队灰度试点",
          detail: "在销售与产品团队上线，收集版式偏好与高频模板沉淀",
        },
        {
          phase: "Phase 4 · W10-W12",
          title: "企业商店正式发布",
          detail: "完成 manifest 严格校验，上架 Anna 应用市场并接入用量看板",
        },
      ],
      highlight: "里程碑门禁：每阶段结束均以真实导出文件质量与平均耗时作为验收标准。",
      notes:
        "强调 W1-W3 阶段借助 Mock 模式即可并行推进 UI 设计、数据结构评审和导出排版测试，不阻塞前端交付。",
    },
    {
      id: "slide-6",
      layout: "closing",
      eyebrow: "06 · 下一步行动计划",
      title: "立即启动试点，2 周交付首个可用版本",
      subtitle: "明确责任分工，快速验证业务价值闭环",
      bullets: [
        "本周确定首批 2 个高频演示模板（周报复盘 / 客户方案）与品牌主题色",
        "研发团队完成 Anna 开发者账号授权与 staging 环境包校验发布",
        "招募 15 位业务种子用户，建立每周一次的 Prompt 与版式迭代节奏",
      ],
      highlight: "Thank You · 欢迎现场体验实时微调与一键导出 .pptx",
      notes:
        "收尾呼吁现场拍板种子团队名单，并可直接点击右上角导出按钮展示生成的 .pptx 成品效果。",
    },
  ],
};

export function buildMockOutline(req: OutlineRequest): PresentationOutline {
  const cleanTopic = req.topic.trim() || MOCK_SIX_PAGE_DECK_JSON.title;
  const targetCount = Math.max(3, Math.min(10, req.slideCount || 6));

  const baseItems: OutlineItem[] = [
    {
      id: "outline-1",
      title: cleanTopic,
      layout: "cover",
      summary: `面向「${req.audience}」的核心主题开场与定位阐述`,
      keyPoints: [
        `核心主题：${cleanTopic}`,
        `表达风格：${req.style}`,
        "明确本次汇报的核心议题与预期决策",
      ],
    },
    {
      id: "outline-2",
      title: "现状洞察与核心挑战",
      layout: "bullets",
      summary: "拆解当前业务痛点与机会窗口，建立统一共识",
      keyPoints: [
        "现有流程存在效率瓶颈与信息割裂问题",
        "传统方案交付周期长、维护与安全治理成本高",
        "AI 宿主化与纯前端工作台带来全新破局路径",
        "以终为始：聚焦可编辑、可导出的端到端交付闭环",
      ],
    },
    {
      id: "outline-3",
      title: "关键成效与量化指标",
      layout: "metrics",
      summary: "用 4 组核心指标呈现效率提升、成本下降与采纳率表现",
      keyPoints: [
        "整体产出效率提升 68%，大幅缩短初稿耗时",
        "零独立后端架构降低 75% 研发与运维投入",
        "团队周活采纳率达到 84%，显著优于纯对话框",
        "平台统一计量，单次生成成本透明可控",
      ],
    },
    {
      id: "outline-4",
      title: "方案对比与架构优势",
      layout: "two-column",
      summary: "左右双栏对比传统自建方案与 Anna App 纯前端方案",
      keyPoints: [
        "传统方案：后端维护重、密钥分散、模型切换慢",
        "Anna 方案：纯前端 SPA、宿主 AI 代理、安全合规",
        "支持 Mock 开关零额度联调，加速产品迭代",
      ],
    },
    {
      id: "outline-5",
      title: "分阶段实施路线图",
      layout: "timeline",
      summary: "按 4 个里程碑推进从原型验证到正式发布上线",
      keyPoints: [
        "Phase 1：完成前端骨架、结构化协议与 Mock 验证",
        "Phase 2：对接 Anna 宿主 LLM 流式生成与存储能力",
        "Phase 3：种子业务团队灰度试用并打磨版式模板",
        "Phase 4：通过 manifest 校验并正式上架分发",
      ],
    },
    {
      id: "outline-6",
      title: "下一步行动与落地建议",
      layout: "closing",
      summary: "收束核心结论，明确近期行动项与责任节点",
      keyPoints: [
        "确认首批重点场景模板与企业视觉规范",
        "完成 Anna 开发者环境联调与质量验收",
        "启动种子用户共创，按周迭代体验细节",
      ],
    },
  ];

  // Adjust item count if user chose something other than 6
  const items: OutlineItem[] = [];
  if (targetCount === 6) {
    items.push(...baseItems);
  } else if (targetCount < 6) {
    items.push(baseItems[0]);
    for (let i = 1; i < targetCount - 1; i++) {
      items.push(baseItems[i]);
    }
    items.push(baseItems[5]);
  } else {
    items.push(...baseItems.slice(0, 5));
    for (let extra = 6; extra < targetCount; extra++) {
      items.push({
        id: `outline-extra-${extra}`,
        title: `专题深化 ${extra - 5}：关键能力与案例拆解`,
        layout: extra % 2 === 0 ? "bullets" : "two-column",
        summary: `围绕「${cleanTopic}」展开专项细节分析与最佳实践`,
        keyPoints: [
          "核心场景工作流拆解与角色协同方式",
          "关键风险识别与兜底治理机制",
          "标杆案例复盘与可复用经验沉淀",
        ],
      });
    }
    items.push(baseItems[5]);
  }

  return {
    topic: cleanTopic,
    title: cleanTopic,
    subtitle: `${req.audience} · ${req.style}`,
    audience: req.audience,
    style: req.style,
    items: items.map((item, idx) => ({ ...item, id: `outline-${idx + 1}` })),
  };
}

function buildFallbackSlideFromOutline(
  item: OutlineItem,
  index: number,
  outline: PresentationOutline
): Slide {
  const num = String(index + 1).padStart(2, "0");
  const template = MOCK_SIX_PAGE_DECK_JSON.slides[index];

  const base: Slide = {
    id: `slide-${index + 1}`,
    layout: item.layout,
    eyebrow:
      item.layout === "cover"
        ? `PRESENTATION · ${new Date().getFullYear()}`
        : `${num} · ${item.summary.slice(0, 14) || "核心章节"}`,
    title: item.title,
    subtitle: item.summary || outline.subtitle,
    highlight: template?.highlight ?? `聚焦「${outline.title}」的关键执行要点`,
    notes:
      template?.notes ??
      `本页围绕「${item.title}」展开，建议结合业务实例向「${outline.audience}」补充说明。`,
  };

  const layout: SlideLayout = item.layout;

  if (layout === "cover") {
    return {
      ...base,
      subtitle: outline.subtitle || item.summary,
      highlight: `目标受众：${outline.audience} · 风格：${outline.style}`,
    };
  }

  if (layout === "metrics") {
    return {
      ...base,
      metrics: template?.metrics ?? [
        {
          label: "效率提升",
          value: "+68%",
          delta: "较传统方式",
          description: item.keyPoints[0] || "显著缩短初稿构建与排版时间",
        },
        {
          label: "研发投入",
          value: "-75%",
          delta: "纯前端零后端",
          description: item.keyPoints[1] || "无需单独维护代理服务与鉴权",
        },
        {
          label: "采纳率",
          value: "84%",
          delta: "团队周活",
          description: item.keyPoints[2] || "实时可视化编辑提升复用体验",
        },
        {
          label: "单次成本",
          value: "¥0.42",
          delta: "平台统一计费",
          description: item.keyPoints[3] || "按实际 Token 用量透明结算",
        },
      ],
    };
  }

  if (layout === "two-column") {
    return {
      ...base,
      columns: template?.columns ?? [
        {
          heading: "现状与挑战",
          points:
            item.keyPoints.slice(0, 2).length > 0
              ? item.keyPoints.slice(0, 2)
              : ["流程分散、手工排版耗时", "缺少统一的数据与安全治理"],
        },
        {
          heading: "优化方案与收益",
          points:
            item.keyPoints.slice(2).length > 0
              ? item.keyPoints.slice(2)
              : ["结构化生成 + 实时预览微调", "一键导出标准 .pptx 交付件"],
        },
      ],
    };
  }

  if (layout === "timeline") {
    return {
      ...base,
      timeline:
        template?.timeline ??
        (item.keyPoints.length >= 3
          ? item.keyPoints.slice(0, 4).map((pt, i) => ({
              phase: `Phase ${i + 1}`,
              title: pt.split("：")[0] || `阶段 ${i + 1}`,
              detail: pt.split("：")[1] || pt,
            }))
          : [
              { phase: "Phase 1", title: "需求定义", detail: "明确核心目标与指标" },
              { phase: "Phase 2", title: "原型验证", detail: "快速跑通端到端流程" },
              { phase: "Phase 3", title: "灰度试点", detail: "收集一线反馈持续优化" },
              { phase: "Phase 4", title: "全面推广", detail: "沉淀标准模板规模化复用" },
            ]),
    };
  }

  if (layout === "closing") {
    return {
      ...base,
      bullets:
        item.keyPoints.length > 0
          ? item.keyPoints
          : template?.bullets ?? ["明确下一阶段里程碑与责任人", "立即开展试点并跟踪关键指标"],
      highlight: "Thank You · 欢迎沟通交流与现场演示",
    };
  }

  // Default: bullets
  return {
    ...base,
    bullets:
      item.keyPoints.length > 0
        ? item.keyPoints
        : template?.bullets ?? ["核心要点一", "核心要点二", "核心要点三"],
  };
}

/**
 * Build a 6-page (or outline-matched) structured Slide Deck JSON in Mock mode,
 * preserving every user edit made in Step 1's outline editor.
 */
export function buildMockDeck(
  outline: PresentationOutline,
  themeId: DeckThemeId
): SlideDeck {
  const slides = outline.items.map((item, idx) =>
    buildFallbackSlideFromOutline(item, idx, outline)
  );

  return {
    title: outline.title,
    subtitle: outline.subtitle,
    themeId,
    author: "Anna AI PPT Studio (Mock)",
    slides,
  };
}

export function buildMockRefinedSlide(slide: Slide, instruction: string): Slide {
  const cleanInst = instruction.trim();
  const suffix = cleanInst ? `（已按「${cleanInst.slice(0, 16)}」润色）` : "（已优化）";

  return {
    ...slide,
    subtitle: slide.subtitle ? `${slide.subtitle} · 精炼版` : `聚焦核心价值${suffix}`,
    bullets: slide.bullets?.map((b) =>
      b.endsWith("。") ? b : `${b}（强化行动导向）`
    ),
    highlight: cleanInst
      ? `AI 润色建议：已围绕「${cleanInst}」优化表达节奏与信息密度。`
      : slide.highlight,
    notes: `${slide.notes ? `${slide.notes}\n` : ""}[Mock 润色记录] 指令：${cleanInst || "精炼表达"}`,
  };
}

export type SlideLayout =
  | "cover"
  | "bullets"
  | "two-column"
  | "metrics"
  | "timeline"
  | "closing";

export interface SlideMetric {
  label: string;
  value: string;
  delta?: string;
  description?: string;
}

export interface SlideColumn {
  heading: string;
  points: string[];
}

export interface SlideTimelineItem {
  phase: string;
  title: string;
  detail: string;
}

export interface Slide {
  id: string;
  layout: SlideLayout;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  bullets?: string[];
  columns?: [SlideColumn, SlideColumn];
  metrics?: SlideMetric[];
  timeline?: SlideTimelineItem[];
  highlight?: string;
  notes?: string;
}

export interface SlideDeck {
  title: string;
  subtitle: string;
  themeId: DeckThemeId;
  author?: string;
  slides: Slide[];
}

export interface OutlineItem {
  id: string;
  title: string;
  layout: SlideLayout;
  summary: string;
  keyPoints: string[];
}

export interface PresentationOutline {
  topic: string;
  title: string;
  subtitle: string;
  audience: string;
  style: string;
  items: OutlineItem[];
}

export type DeckThemeId =
  | "obsidian-gold"
  | "cobalt-aurora"
  | "crimson-velvet"
  | "emerald-luxe"
  | "espresso-editorial"
  | "swiss-cobalt";

export interface DeckTheme {
  id: DeckThemeId;
  name: string;
  description: string;
  /** Hex colors WITHOUT leading '#' for PptxGenJS compatibility; prepend '#' in CSS */
  bg: string;
  surface: string;
  surfaceBorder: string;
  coverBg: string;
  primary: string;
  accent: string;
  text: string;
  muted: string;
  coverText: string;
  coverMuted: string;
  isDarkSlide: boolean;
}

export interface OutlineRequest {
  topic: string;
  audience: string;
  style: string;
  slideCount: number;
}

export interface DeckGenerateRequest {
  outline: PresentationOutline;
  themeId: DeckThemeId;
}

export interface SlideRefineRequest {
  deckTitle: string;
  slide: Slide;
  instruction: string;
}

export interface LlmCallMeta {
  source: "mock" | "anna-host";
  model: string;
  latencyMs: number;
  totalTokens?: number;
  truncated?: boolean;
}

export interface OutlineResponse {
  outline: PresentationOutline;
  meta: LlmCallMeta;
}

export interface DeckResponse {
  deck: SlideDeck;
  meta: LlmCallMeta;
}

export interface SlideRefineResponse {
  slide: Slide;
  meta: LlmCallMeta;
}

export type WorkflowStep = "topic" | "outline" | "studio";

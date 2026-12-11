import { Check } from "lucide-react";
import type { DeckTheme, DeckThemeId } from "../types/slide";

interface ThemeThumbnailProps {
  theme: DeckTheme;
  selected: boolean;
  onSelect: () => void;
}

const THEME_SPECIMENS: Record<
  DeckThemeId,
  { tag: string; headline: string; metric: string }
> = {
  "obsidian-gold": {
    tag: "KEYNOTE",
    headline: "战略规划",
    metric: "98%",
  },
  "cobalt-aurora": {
    tag: "TECH",
    headline: "技术演进",
    metric: "3.8x",
  },
  "crimson-velvet": {
    tag: "LAUNCH",
    headline: "新品发布",
    metric: "No.1",
  },
  "emerald-luxe": {
    tag: "GROWTH",
    headline: "业务增长",
    metric: "+68%",
  },
  "espresso-editorial": {
    tag: "EDITORIAL",
    headline: "设计提案",
    metric: "2026",
  },
  "swiss-cobalt": {
    tag: "REPORT",
    headline: "季度复盘",
    metric: "A+",
  },
};

/**
 * Clean Pitch/Chronicle theme selector card:
 * Color & layout diversity live strictly inside the 16:10 slide specimen,
 * while the outer chrome obeys strict 1px #E4E4E7 border & 2px #18181B active ring.
 */
export function ThemeThumbnail({
  theme,
  selected,
  onSelect,
}: ThemeThumbnailProps) {
  const specimen = THEME_SPECIMENS[theme.id];

  return (
    <button
      type="button"
      onClick={onSelect}
      className="group flex flex-col items-start gap-2 text-left outline-none"
    >
      <div
        className={`relative aspect-[16/10] w-full overflow-hidden rounded-xl border transition-colors ${
          selected
            ? "border-[#18181B] ring-2 ring-[#18181B] ring-offset-2 ring-offset-[#FAFAFA] dark:border-[#FAFAFA] dark:ring-[#FAFAFA] dark:ring-offset-[#09090B]"
            : "border-[#E4E4E7] shadow-subtle hover:border-[#D4D4D8] dark:border-[#27272A] dark:hover:border-[#3F3F46]"
        }`}
        style={{ backgroundColor: `#${theme.bg}` }}
      >
        {/* Slide-internal decorative geometry */}
        <svg
          viewBox="0 0 160 100"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-30"
          fill="none"
        >
          <circle
            cx="138"
            cy="22"
            r="34"
            stroke={`#${theme.primary}`}
            strokeWidth="1"
          />
          <circle
            cx="138"
            cy="22"
            r="52"
            stroke={`#${theme.accent}`}
            strokeWidth="0.7"
            strokeDasharray="2 3"
          />
        </svg>

        {/* Slide-internal typography & micro KPI specimen */}
        <div className="relative z-10 flex h-full flex-col justify-between p-2.5">
          <div className="flex items-center justify-between">
            <span
              className="rounded px-1.5 py-0.5 text-[7px] font-semibold tracking-[0.14em]"
              style={{
                backgroundColor: `#${theme.primary}26`,
                color: `#${theme.primary}`,
              }}
            >
              {specimen.tag}
            </span>

            {selected && (
              <span className="flex h-4 w-4 items-center justify-center rounded-md bg-[#18181B] text-white dark:bg-[#FAFAFA] dark:text-[#09090B]">
                <Check className="h-2.5 w-2.5 stroke-[3]" />
              </span>
            )}
          </div>

          <div className="flex items-end justify-between gap-2">
            <div className="min-w-0">
              <div
                className="truncate text-[12px] font-bold tracking-tight"
                style={{ color: `#${theme.text}` }}
              >
                {specimen.headline}
              </div>
              <div
                className="mt-1 h-[2px] w-6 rounded-full"
                style={{ backgroundColor: `#${theme.primary}` }}
              />
            </div>

            <div
              className="shrink-0 rounded-md border px-1.5 py-0.5 text-right"
              style={{
                backgroundColor: `#${theme.surface}`,
                borderColor: `#${theme.surfaceBorder}`,
              }}
            >
              <div
                className="font-mono text-[9px] font-bold leading-none"
                style={{ color: `#${theme.primary}` }}
              >
                {specimen.metric}
              </div>
            </div>
          </div>
        </div>
      </div>

      <span
        className={`text-xs font-medium transition-colors ${
          selected
            ? "text-[#09090B] dark:text-[#FAFAFA]"
            : "text-[#71717A] group-hover:text-[#09090B] dark:text-[#A1A1AA] dark:group-hover:text-[#FAFAFA]"
        }`}
      >
        {theme.name}
      </span>
    </button>
  );
}

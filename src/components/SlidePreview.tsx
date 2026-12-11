import { Check } from "lucide-react";
import { DECK_THEMES, DEFAULT_THEME_ID } from "../constants/themes";
import type { DeckThemeId, Slide } from "../types/slide";

interface SlidePreviewProps {
  slide: Slide;
  themeId: DeckThemeId;
  deckTitle: string;
  author?: string;
  index: number;
  total: number;
  compact?: boolean;
}

const SPARKLINE_PATHS = [
  "M2 22 C 12 20, 18 14, 28 13 C 38 12, 46 6, 58 3",
  "M2 18 C 14 21, 22 10, 34 11 C 44 12, 50 5, 58 2",
  "M2 23 C 16 17, 24 18, 36 9 C 46 4, 52 6, 58 3",
  "M2 14 C 14 10, 22 16, 34 8 C 44 4, 52 5, 58 2",
];

export function SlidePreview({
  slide,
  themeId,
  deckTitle,
  author,
  index,
  total,
  compact = false,
}: SlidePreviewProps) {
  const theme = DECK_THEMES[themeId] ?? DECK_THEMES[DEFAULT_THEME_ID];

  const bg = `#${theme.bg}`;
  const surface = `#${theme.surface}`;
  const border = `#${theme.surfaceBorder}`;
  const coverBg = `#${theme.coverBg}`;
  const primary = `#${theme.primary}`;
  const accent = `#${theme.accent}`;
  const text = `#${theme.text}`;
  const muted = `#${theme.muted}`;
  const coverText = `#${theme.coverText}`;
  const coverMuted = `#${theme.coverMuted}`;

  const frameClass = compact
    ? "rounded-lg"
    : "rounded-xl border border-[#E4E4E7] shadow-subtle dark:border-[#27272A]";

  /* ── 1. COVER SLIDE (Cinematic Split + Architectural SVG Art) ── */
  if (slide.layout === "cover") {
    return (
      <div
        className={`relative flex aspect-video w-full flex-col justify-between overflow-hidden ${frameClass}`}
        style={{ backgroundColor: coverBg, color: coverText }}
      >
        {/* Multi-layer ambient gradient mesh */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(65% 75% at 88% 20%, ${primary}44 0%, transparent 70%), radial-gradient(50% 60% at 72% 85%, ${accent}33 0%, transparent 72%)`,
          }}
        />

        {/* Bespoke SVG geometric orbital rings */}
        <svg
          viewBox="0 0 800 450"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
          fill="none"
        >
          <circle cx="670" cy="195" r="145" stroke={primary} strokeWidth="1.2" />
          <circle
            cx="670"
            cy="195"
            r="210"
            stroke={accent}
            strokeWidth="1"
            strokeDasharray="4 6"
          />
          <circle cx="670" cy="195" r="78" fill={primary} fillOpacity="0.12" />
          <line x1="525" y1="195" x2="800" y2="195" stroke={primary} strokeOpacity="0.25" />
          <line x1="670" y1="0" x2="670" y2="450" stroke={primary} strokeOpacity="0.2" />
        </svg>

        <div
          className={`relative z-10 flex flex-1 flex-col justify-center ${
            compact ? "px-3.5 py-2.5 pr-8" : "max-w-[76%] px-12 py-10 sm:px-16"
          }`}
        >
          {slide.eyebrow && (
            <div className="mb-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full font-semibold uppercase tracking-[0.18em] ${
                  compact
                    ? "text-[5.5px]"
                    : "border px-3 py-1 text-[10px] backdrop-blur-md"
                }`}
                style={{
                  color: primary,
                  borderColor: compact ? "transparent" : `${primary}55`,
                  backgroundColor: compact ? "transparent" : `${primary}1A`,
                }}
              >
                {slide.eyebrow}
              </span>
            </div>
          )}

          <h2
            className={`font-extrabold tracking-tight ${
              compact
                ? "line-clamp-2 text-[10px] leading-tight"
                : "mt-2 text-2xl leading-[1.12] sm:text-4xl lg:text-[44px]"
            }`}
          >
            {slide.title}
          </h2>

          {slide.subtitle && (
            <p
              className={`${
                compact
                  ? "mt-1 line-clamp-2 text-[6.5px]"
                  : "mt-4 max-w-xl text-sm leading-relaxed sm:text-base"
              }`}
              style={{ color: coverMuted }}
            >
              {slide.subtitle}
            </p>
          )}
        </div>

        {!compact && (
          <div
            className="relative z-10 flex items-center justify-between border-t border-white/10 bg-black/15 px-12 py-4 text-xs backdrop-blur-md sm:px-16"
            style={{ color: coverMuted }}
          >
            <span className="truncate font-medium">
              {[slide.highlight, author].filter(Boolean).join("   ·   ")}
            </span>
            <span className="shrink-0 font-mono text-[11px] font-semibold">
              {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
            </span>
          </div>
        )}
      </div>
    );
  }

  /* ── 2. CLOSING SLIDE (Cinematic Sign-Off) ── */
  if (slide.layout === "closing") {
    return (
      <div
        className={`relative flex aspect-video w-full flex-col justify-between overflow-hidden ${frameClass}`}
        style={{ backgroundColor: coverBg, color: coverText }}
      >
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(60% 70% at 15% 15%, ${primary}38 0%, transparent 68%), radial-gradient(50% 60% at 90% 90%, ${accent}2E 0%, transparent 72%)`,
          }}
        />

        <div
          className={`relative z-10 flex flex-1 flex-col justify-between ${
            compact ? "p-3" : "px-12 py-9 sm:px-16 sm:py-11"
          }`}
        >
          <div>
            {slide.eyebrow && (
              <div
                className={`font-semibold uppercase tracking-[0.18em] ${
                  compact ? "text-[5.5px]" : "text-[11px]"
                }`}
                style={{ color: primary }}
              >
                {slide.eyebrow}
              </div>
            )}
            <h2
              className={`font-extrabold tracking-tight ${
                compact
                  ? "mt-1 line-clamp-2 text-[10px]"
                  : "mt-2 text-2xl sm:text-3xl lg:text-4xl"
              }`}
            >
              {slide.title}
            </h2>
            {slide.subtitle && !compact && (
              <p className="mt-2 text-sm" style={{ color: coverMuted }}>
                {slide.subtitle}
              </p>
            )}
          </div>

          {!compact && (slide.bullets?.length ?? 0) > 0 && (
            <div className="my-5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {slide.bullets!.slice(0, 3).map((act, i) => (
                <div
                  key={i}
                  className="flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur-md"
                >
                  <span
                    className="mb-2 inline-flex h-6 w-6 items-center justify-center rounded-lg font-mono text-[11px] font-bold"
                    style={{ backgroundColor: `${primary}28`, color: primary }}
                  >
                    0{i + 1}
                  </span>
                  <p className="line-clamp-3 text-xs leading-relaxed text-white/90 sm:text-[13px]">
                    {act}
                  </p>
                </div>
              ))}
            </div>
          )}

          {!compact && (
            <div className="flex items-center justify-between border-t border-white/10 pt-3.5">
              <span
                className="truncate text-sm font-semibold"
                style={{ color: primary }}
              >
                {slide.highlight || "Thank You"}
              </span>
              <span
                className="font-mono text-[11px] font-semibold"
                style={{ color: coverMuted }}
              >
                {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
              </span>
            </div>
          )}
        </div>
      </div>
    );
  }

  /* ── 3. BULLETS SLIDE (Asymmetric 38% / 62% Pitch Editorial Split) ── */
  if (slide.layout === "bullets") {
    return (
      <div
        className={`relative flex aspect-video w-full flex-col overflow-hidden ${frameClass}`}
        style={{ backgroundColor: bg, color: text, borderColor: border }}
      >
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(50% 60% at 0% 0%, ${primary}${theme.isDarkSlide ? "1E" : "10"} 0%, transparent 70%)`,
          }}
        />

        <div
          className={`relative z-10 flex flex-1 ${
            compact ? "gap-2 p-2.5" : "gap-10 px-10 py-8 sm:px-12 sm:py-10"
          }`}
        >
          {/* Left Editorial Title Column (38%) */}
          <div className="flex w-[38%] shrink-0 flex-col justify-between">
            <div>
              {slide.eyebrow && (
                <div
                  className={`font-bold uppercase tracking-[0.16em] ${
                    compact ? "text-[5px]" : "text-[10px]"
                  }`}
                  style={{ color: primary }}
                >
                  {slide.eyebrow}
                </div>
              )}
              <div
                className={`${compact ? "my-1 h-0.5 w-4" : "my-3 h-1 w-10"} rounded-full`}
                style={{ backgroundColor: primary }}
              />
              <h2
                className={`font-extrabold tracking-tight ${
                  compact
                    ? "line-clamp-3 text-[8.5px] leading-tight"
                    : "text-xl leading-snug sm:text-2xl lg:text-[28px]"
                }`}
              >
                {slide.title}
              </h2>
              {slide.subtitle && !compact && (
                <p
                  className="mt-3 text-xs leading-relaxed sm:text-[13px]"
                  style={{ color: muted }}
                >
                  {slide.subtitle}
                </p>
              )}
            </div>

            {slide.highlight && !compact && (
              <div
                className="rounded-xl border-l-2 pl-3 text-[11px] font-medium leading-relaxed"
                style={{ borderColor: primary, color: muted }}
              >
                {slide.highlight}
              </div>
            )}
          </div>

          {/* Right Clean Numbered Editorial List (62%) */}
          <div className="flex flex-1 flex-col justify-center">
            <div
              className="divide-y"
              style={{ borderColor: border }}
            >
              {(slide.bullets ?? []).slice(0, compact ? 3 : 5).map((item, i) => (
                <div
                  key={i}
                  className={`flex items-start ${
                    compact ? "gap-1.5 py-1" : "gap-4 py-3.5 first:pt-0 last:pb-0"
                  }`}
                  style={{ borderColor: border }}
                >
                  <span
                    className={`shrink-0 font-mono font-bold ${
                      compact ? "text-[6px]" : "mt-0.5 text-sm"
                    }`}
                    style={{ color: primary }}
                  >
                    0{i + 1}
                  </span>
                  <p
                    className={
                      compact
                        ? "line-clamp-2 text-[6px] leading-tight"
                        : "line-clamp-2 text-xs font-medium leading-relaxed sm:text-[14px]"
                    }
                  >
                    {item}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {!compact && (
          <div
            className="relative z-10 flex shrink-0 items-center justify-between px-10 pb-4 text-[10px] sm:px-12"
            style={{ color: muted }}
          >
            <span className="truncate">{deckTitle}</span>
            <span className="font-mono font-semibold">
              {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
            </span>
          </div>
        )}
      </div>
    );
  }

  /* ── 4. METRICS / TWO-COLUMN / TIMELINE (Elevated Keynote Layouts) ── */
  return (
    <div
      className={`relative flex aspect-video w-full flex-col overflow-hidden ${frameClass}`}
      style={{ backgroundColor: bg, color: text, borderColor: border }}
    >
      {/* Subtle atmospheric glow */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: `radial-gradient(50% 50% at 95% 0%, ${primary}${theme.isDarkSlide ? "20" : "10"} 0%, transparent 70%)`,
        }}
      />

      <div
        className={`relative z-10 flex flex-1 flex-col overflow-hidden ${
          compact ? "p-2.5" : "px-10 pb-5 pt-7 sm:px-12 sm:pt-8"
        }`}
      >
        {/* Header */}
        <div className={`shrink-0 ${compact ? "pb-1" : "pb-4"}`}>
          {slide.eyebrow && (
            <div
              className={`font-bold uppercase tracking-[0.16em] ${
                compact ? "text-[5px]" : "text-[10px]"
              }`}
              style={{ color: primary }}
            >
              {slide.eyebrow}
            </div>
          )}
          <div className="flex items-end justify-between gap-4">
            <h2
              className={`font-extrabold tracking-tight ${
                compact
                  ? "line-clamp-1 text-[9px]"
                  : "mt-1 text-xl sm:text-2xl lg:text-[26px]"
              }`}
            >
              {slide.title}
            </h2>
            {slide.subtitle && !compact && (
              <p
                className="hidden max-w-xs truncate text-right text-xs lg:block"
                style={{ color: muted }}
              >
                {slide.subtitle}
              </p>
            )}
          </div>
        </div>

        {/* Body */}
        <div className="flex flex-1 flex-col justify-center overflow-hidden">
          {slide.layout === "metrics" && (
            <div
              className={`grid h-full max-h-[275px] ${
                (slide.metrics?.length ?? 0) >= 4
                  ? "grid-cols-2 sm:grid-cols-4"
                  : "grid-cols-3"
              } ${compact ? "gap-1" : "gap-4"}`}
            >
              {(slide.metrics ?? []).slice(0, 4).map((m, i) => {
                const col = i % 2 === 0 ? primary : accent;
                return (
                  <div
                    key={i}
                    className={`relative flex flex-col justify-between overflow-hidden rounded-2xl border ${
                      compact ? "p-1.5" : "p-5"
                    }`}
                    style={{ backgroundColor: surface, borderColor: border }}
                  >
                    <div>
                      <div
                        className={
                          compact
                            ? "truncate text-[5.5px] font-medium"
                            : "text-xs font-semibold"
                        }
                        style={{ color: muted }}
                      >
                        {m.label}
                      </div>
                      <div
                        className={`font-extrabold tabular-nums tracking-tight ${
                          compact
                            ? "mt-0.5 text-[10px]"
                            : "mt-2 text-2xl sm:text-3xl lg:text-[36px]"
                        }`}
                        style={{ color: col }}
                      >
                        {m.value}
                      </div>
                      {m.delta && !compact && (
                        <span
                          className="mt-2 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold"
                          style={{ backgroundColor: `${col}18`, color: col }}
                        >
                          {m.delta}
                        </span>
                      )}
                    </div>

                    {/* Inline SVG Sparkline Micro-Chart */}
                    {!compact && (
                      <div className="mt-3">
                        <svg
                          viewBox="0 0 60 26"
                          className="mb-2 h-6 w-16 opacity-85"
                          fill="none"
                        >
                          <path
                            d={SPARKLINE_PATHS[i % SPARKLINE_PATHS.length]}
                            stroke={col}
                            strokeWidth="2.2"
                            strokeLinecap="round"
                          />
                        </svg>
                        {m.description && (
                          <p
                            className="line-clamp-2 text-[11px] leading-relaxed"
                            style={{ color: muted }}
                          >
                            {m.description}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {slide.layout === "two-column" && (
            <div className={`grid grid-cols-2 ${compact ? "gap-1.5" : "gap-5"}`}>
              {(slide.columns ?? []).slice(0, 2).map((col, i) => {
                const isHighlight = i === 1;
                return (
                  <div
                    key={i}
                    className={`flex flex-col overflow-hidden rounded-2xl border ${
                      compact ? "p-1.5" : "p-6"
                    }`}
                    style={{
                      backgroundColor: isHighlight ? `${primary}10` : surface,
                      borderColor: isHighlight ? `${primary}66` : border,
                    }}
                  >
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <div
                        className={`font-bold ${
                          compact ? "truncate text-[7px]" : "text-base"
                        }`}
                        style={{ color: isHighlight ? primary : text }}
                      >
                        {col.heading}
                      </div>
                      {!compact && isHighlight && (
                        <span
                          className="rounded-full px-2.5 py-0.5 text-[10px] font-bold text-white"
                          style={{ backgroundColor: primary }}
                        >
                          推荐
                        </span>
                      )}
                    </div>

                    <ul className={compact ? "space-y-0.5" : "space-y-2.5"}>
                      {col.points.slice(0, compact ? 3 : 5).map((pt, pIdx) => (
                        <li
                          key={pIdx}
                          className={`flex items-start gap-2.5 ${
                            compact ? "text-[6px]" : "text-xs leading-relaxed sm:text-[13.5px]"
                          }`}
                        >
                          {isHighlight && !compact ? (
                            <span
                              className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-white"
                              style={{ backgroundColor: primary }}
                            >
                              <Check className="h-2.5 w-2.5 stroke-[3]" />
                            </span>
                          ) : (
                            <span
                              className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                              style={{ backgroundColor: muted, opacity: 0.6 }}
                            />
                          )}
                          <span className="line-clamp-2">{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          )}

          {slide.layout === "timeline" && (
            <div className="relative flex flex-col justify-center">
              {!compact && (
                <div
                  className="mb-4 h-[2px] w-full rounded-full"
                  style={{
                    background: `linear-gradient(90deg, ${primary}, ${accent}, ${border})`,
                  }}
                />
              )}
              <div
                className={`grid ${
                  (slide.timeline?.length ?? 0) >= 4
                    ? "grid-cols-2 sm:grid-cols-4"
                    : "grid-cols-3"
                } ${compact ? "gap-1" : "gap-4"}`}
              >
                {(slide.timeline ?? []).slice(0, 4).map((st, i) => {
                  const col = i % 2 === 0 ? primary : accent;
                  return (
                    <div key={i} className="flex flex-col">
                      <div className="mb-2 flex items-center gap-2">
                        <span
                          className={`flex shrink-0 items-center justify-center rounded-full font-mono font-bold text-white shadow-sm ${
                            compact ? "h-2.5 w-2.5 text-[5px]" : "h-6 w-6 text-[11px]"
                          }`}
                          style={{ backgroundColor: col }}
                        >
                          {i + 1}
                        </span>
                        <span
                          className={`truncate font-bold ${
                            compact ? "text-[5.5px]" : "text-[11px]"
                          }`}
                          style={{ color: col }}
                        >
                          {st.phase}
                        </span>
                      </div>
                      <div
                        className={`flex-1 rounded-2xl border ${
                          compact ? "p-1" : "p-4"
                        }`}
                        style={{ backgroundColor: surface, borderColor: border }}
                      >
                        <div
                          className={`font-bold ${
                            compact ? "line-clamp-1 text-[6.5px]" : "text-sm"
                          }`}
                        >
                          {st.title}
                        </div>
                        {!compact && (
                          <p
                            className="mt-2 line-clamp-3 text-[11.5px] leading-relaxed"
                            style={{ color: muted }}
                          >
                            {st.detail}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        {!compact && (
          <div
            className="mt-4 flex shrink-0 items-center justify-between text-[10px]"
            style={{ color: muted }}
          >
            <span className="truncate font-medium">
              {slide.highlight || deckTitle}
            </span>
            <span className="shrink-0 font-mono font-semibold">
              {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

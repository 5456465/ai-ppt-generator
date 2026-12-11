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

  /* ── 1. COVER SLIDE ── */
  if (slide.layout === "cover") {
    return (
      <div
        className={`relative flex aspect-video w-full flex-col justify-between overflow-hidden ${frameClass}`}
        style={{ backgroundColor: coverBg, color: coverText }}
      >
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(65% 75% at 88% 20%, ${primary}3A 0%, transparent 70%), radial-gradient(50% 60% at 72% 85%, ${accent}2A 0%, transparent 72%)`,
          }}
        />

        <svg
          viewBox="0 0 800 450"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-30"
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
          <circle cx="670" cy="195" r="76" fill={primary} fillOpacity="0.1" />
        </svg>

        <div
          className={`relative z-10 flex flex-1 flex-col justify-center ${
            compact ? "px-3.5 py-2.5 pr-8" : "max-w-[78%] px-12 py-10 sm:px-14"
          }`}
        >
          {slide.eyebrow && (
            <div className="mb-2">
              <span
                className={`inline-flex items-center rounded-md font-semibold uppercase tracking-[0.16em] ${
                  compact ? "text-[5.5px]" : "border px-2.5 py-0.5 text-[10px]"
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
            className={`font-bold tracking-tight ${
              compact
                ? "line-clamp-2 text-[10px] leading-tight"
                : "mt-2 text-2xl leading-[1.15] sm:text-4xl lg:text-[42px]"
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
            className="relative z-10 flex items-center justify-between border-t border-white/10 px-12 py-4 text-xs sm:px-14"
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

  /* ── 2. CLOSING SLIDE ── */
  if (slide.layout === "closing") {
    return (
      <div
        className={`relative flex aspect-video w-full flex-col justify-between overflow-hidden ${frameClass}`}
        style={{ backgroundColor: coverBg, color: coverText }}
      >
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(60% 70% at 15% 15%, ${primary}30 0%, transparent 68%), radial-gradient(50% 60% at 90% 90%, ${accent}24 0%, transparent 72%)`,
          }}
        />

        <div
          className={`relative z-10 flex flex-1 flex-col justify-between ${
            compact ? "p-3" : "px-12 py-9 sm:px-14 sm:py-10"
          }`}
        >
          <div>
            {slide.eyebrow && (
              <div
                className={`font-semibold uppercase tracking-[0.16em] ${
                  compact ? "text-[5.5px]" : "text-[11px]"
                }`}
                style={{ color: primary }}
              >
                {slide.eyebrow}
              </div>
            )}
            <h2
              className={`font-bold tracking-tight ${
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
            <div className="my-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {slide.bullets!.slice(0, 3).map((act, i) => (
                <div
                  key={i}
                  className="flex flex-col justify-between rounded-xl border border-white/10 bg-white/[0.06] p-4"
                >
                  <span
                    className="mb-2.5 inline-flex h-6 w-6 items-center justify-center rounded-md font-mono text-[11px] font-bold"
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

  /* ── 3. BULLETS SLIDE (38% / 62% Asymmetric Editorial Split) ── */
  if (slide.layout === "bullets") {
    return (
      <div
        className={`relative flex aspect-video w-full flex-col overflow-hidden ${frameClass}`}
        style={{ backgroundColor: bg, color: text, borderColor: border }}
      >
        <div
          className={`relative z-10 flex flex-1 ${
            compact ? "gap-2 p-2.5" : "gap-10 px-10 py-8 sm:px-12 sm:py-10"
          }`}
        >
          <div className="flex w-[38%] shrink-0 flex-col justify-between">
            <div>
              {slide.eyebrow && (
                <div
                  className={`font-semibold uppercase tracking-[0.14em] ${
                    compact ? "text-[5px]" : "text-[10px]"
                  }`}
                  style={{ color: primary }}
                >
                  {slide.eyebrow}
                </div>
              )}
              <div
                className={`${compact ? "my-1 h-0.5 w-4" : "my-3 h-1 w-9"} rounded-full`}
                style={{ backgroundColor: primary }}
              />
              <h2
                className={`font-bold tracking-tight ${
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
                className="border-l-2 pl-3 text-xs font-medium leading-relaxed"
                style={{ borderColor: primary, color: muted }}
              >
                {slide.highlight}
              </div>
            )}
          </div>

          <div className="flex flex-1 flex-col justify-center">
            <div className="divide-y" style={{ borderColor: border }}>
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

  /* ── 4. METRICS / TWO-COLUMN / TIMELINE (Clean Balanced Proportions) ── */
  return (
    <div
      className={`relative flex aspect-video w-full flex-col overflow-hidden ${frameClass}`}
      style={{ backgroundColor: bg, color: text, borderColor: border }}
    >
      <div
        className={`relative z-10 flex flex-1 flex-col overflow-hidden ${
          compact ? "p-2.5" : "px-10 pb-5 pt-8 sm:px-12 sm:pt-9"
        }`}
      >
        {/* Clean stacked left-aligned Header */}
        <div className={`shrink-0 ${compact ? "pb-1.5" : "pb-6"}`}>
          {slide.eyebrow && (
            <div
              className={`font-semibold uppercase tracking-[0.14em] ${
                compact ? "text-[5px]" : "text-[10px]"
              }`}
              style={{ color: primary }}
            >
              {slide.eyebrow}
            </div>
          )}
          <h2
            className={`font-bold tracking-tight ${
              compact
                ? "line-clamp-1 text-[9px]"
                : "mt-1 text-xl sm:text-2xl lg:text-[28px]"
            }`}
          >
            {slide.title}
          </h2>
          {slide.subtitle && !compact && (
            <p
              className="mt-1.5 max-w-2xl text-xs leading-relaxed sm:text-[13.5px]"
              style={{ color: muted }}
            >
              {slide.subtitle}
            </p>
          )}
        </div>

        {/* Balanced Main Body */}
        <div className="flex flex-1 flex-col overflow-hidden">
          {slide.layout === "metrics" && (
            <div
              className={`grid flex-1 ${
                (slide.metrics?.length ?? 0) >= 4
                  ? "grid-cols-2 sm:grid-cols-4"
                  : "grid-cols-3"
              } ${compact ? "gap-1" : "gap-5"}`}
            >
              {(slide.metrics ?? []).slice(0, 4).map((m, i) => {
                const col = i % 2 === 0 ? primary : accent;
                return (
                  <div
                    key={i}
                    className={`flex flex-col justify-between overflow-hidden rounded-xl border ${
                      compact ? "p-1.5" : "p-6"
                    }`}
                    style={{
                      backgroundColor: surface,
                      borderColor: border,
                      borderTopWidth: compact ? "2px" : "3px",
                      borderTopColor: col,
                    }}
                  >
                    {/* Top: Label + Index */}
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={
                          compact
                            ? "truncate text-[5.5px] font-medium"
                            : "text-xs font-semibold sm:text-[13px]"
                        }
                        style={{ color: muted }}
                      >
                        {m.label}
                      </span>
                      {!compact && (
                        <span
                          className="font-mono text-[10px] font-semibold opacity-50"
                          style={{ color: muted }}
                        >
                          0{i + 1}
                        </span>
                      )}
                    </div>

                    {/* Middle: Monumental KPI Figure + Delta Pill */}
                    <div className={compact ? "my-0.5" : "my-auto py-3"}>
                      <div
                        className={`font-bold tabular-nums tracking-tight ${
                          compact
                            ? "text-[10px] leading-none"
                            : "text-4xl leading-none sm:text-[46px] lg:text-[52px]"
                        }`}
                        style={{ color: col }}
                      >
                        {m.value}
                      </div>
                      {m.delta && !compact && (
                        <span
                          className="mt-3 inline-block rounded-md px-2 py-0.5 text-[11px] font-semibold"
                          style={{ backgroundColor: `${col}18`, color: col }}
                        >
                          {m.delta}
                        </span>
                      )}
                    </div>

                    {/* Bottom: Crisp hairline + Description */}
                    {!compact && (
                      <div
                        className="border-t pt-3.5"
                        style={{ borderColor: border }}
                      >
                        <p
                          className="line-clamp-3 text-xs leading-relaxed sm:text-[13px]"
                          style={{ color: muted }}
                        >
                          {m.description || "关键业务成效指标"}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {slide.layout === "two-column" && (
            <div className={`grid flex-1 grid-cols-2 ${compact ? "gap-1.5" : "gap-5"}`}>
              {(slide.columns ?? []).slice(0, 2).map((col, i) => {
                const isHighlight = i === 1;
                return (
                  <div
                    key={i}
                    className={`flex flex-col justify-between overflow-hidden rounded-xl border ${
                      compact ? "p-1.5" : "p-6"
                    }`}
                    style={{
                      backgroundColor: isHighlight ? `${primary}0D` : surface,
                      borderColor: isHighlight ? `${primary}55` : border,
                      borderTopWidth: compact ? "2px" : "3px",
                      borderTopColor: isHighlight ? primary : border,
                    }}
                  >
                    <div>
                      <div className="mb-4 flex items-center justify-between gap-2">
                        <div
                          className={`font-bold ${
                            compact ? "truncate text-[7px]" : "text-base sm:text-lg"
                          }`}
                          style={{ color: isHighlight ? primary : text }}
                        >
                          {col.heading}
                        </div>
                        {!compact && isHighlight && (
                          <span
                            className="rounded-md px-2 py-0.5 text-[10px] font-semibold text-white"
                            style={{ backgroundColor: primary }}
                          >
                            推荐
                          </span>
                        )}
                      </div>

                      <ul className={compact ? "space-y-0.5" : "space-y-3"}>
                        {col.points.slice(0, compact ? 3 : 5).map((pt, pIdx) => (
                          <li
                            key={pIdx}
                            className={`flex items-start gap-2.5 ${
                              compact ? "text-[6px]" : "text-xs leading-relaxed sm:text-[14px]"
                            }`}
                          >
                            {isHighlight && !compact ? (
                              <span
                                className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-md text-white"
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
                  </div>
                );
              })}
            </div>
          )}

          {slide.layout === "timeline" && (
            <div className="relative flex flex-1 flex-col justify-center">
              {!compact && (
                <div
                  className="mb-5 h-[2px] w-full rounded-full"
                  style={{
                    background: `linear-gradient(90deg, ${primary}, ${accent}, ${border})`,
                  }}
                />
              )}
              <div
                className={`grid flex-1 ${
                  (slide.timeline?.length ?? 0) >= 4
                    ? "grid-cols-2 sm:grid-cols-4"
                    : "grid-cols-3"
                } ${compact ? "gap-1" : "gap-4"}`}
              >
                {(slide.timeline ?? []).slice(0, 4).map((st, i) => {
                  const col = i % 2 === 0 ? primary : accent;
                  return (
                    <div key={i} className="flex flex-col">
                      <div className="mb-2.5 flex items-center gap-2">
                        <span
                          className={`flex shrink-0 items-center justify-center rounded-md font-mono font-bold text-white ${
                            compact ? "h-2.5 w-2.5 text-[5px]" : "h-6 w-6 text-[11px]"
                          }`}
                          style={{ backgroundColor: col }}
                        >
                          {i + 1}
                        </span>
                        <span
                          className={`truncate font-semibold ${
                            compact ? "text-[5.5px]" : "text-xs"
                          }`}
                          style={{ color: col }}
                        >
                          {st.phase}
                        </span>
                      </div>
                      <div
                        className={`flex-1 rounded-xl border ${
                          compact ? "p-1" : "p-4"
                        }`}
                        style={{ backgroundColor: surface, borderColor: border }}
                      >
                        <div
                          className={`font-bold ${
                            compact ? "line-clamp-1 text-[6.5px]" : "text-sm sm:text-[15px]"
                          }`}
                        >
                          {st.title}
                        </div>
                        {!compact && (
                          <p
                            className="mt-2.5 line-clamp-4 text-xs leading-relaxed"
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
            className="mt-4 flex shrink-0 items-center justify-between pt-2 text-[10px]"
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

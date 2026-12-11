import PptxGenJS from "pptxgenjs";
import { DECK_THEMES, DEFAULT_THEME_ID } from "../constants/themes";
import type { DeckTheme, Slide, SlideDeck } from "../types/slide";

const SLIDE_W = 13.333;
const SLIDE_H = 7.5;
const FONT_MAIN = "Microsoft YaHei";

function sanitizeFileName(title: string): string {
  const cleaned = title
    .trim()
    .replace(/[\\/:*?"<>|]+/g, "-")
    .replace(/\s+/g, "_")
    .slice(0, 60);
  return `${cleaned || "ai-presentation"}.pptx`;
}

function addHeaderAndFooter(
  pptx: PptxGenJS,
  pptxSlide: PptxGenJS.Slide,
  slide: Slide,
  theme: DeckTheme,
  index: number,
  total: number,
  deckTitle: string
): void {
  // Subtle top accent bar
  pptxSlide.addShape(pptx.ShapeType.rect, {
    x: 0,
    y: 0,
    w: SLIDE_W,
    h: 0.08,
    fill: { color: theme.primary },
  });

  // Eyebrow label
  if (slide.eyebrow) {
    pptxSlide.addText(slide.eyebrow.toUpperCase(), {
      x: 0.7,
      y: 0.34,
      w: 8.5,
      h: 0.3,
      fontFace: FONT_MAIN,
      fontSize: 10,
      bold: true,
      color: theme.primary,
      charSpacing: 1.5,
      margin: 0,
    });
  }

  // Main slide title
  pptxSlide.addText(slide.title, {
    x: 0.7,
    y: 0.68,
    w: 11.9,
    h: 0.56,
    fontFace: FONT_MAIN,
    fontSize: 25,
    bold: true,
    color: theme.text,
    margin: 0,
  });

  // Subtitle
  if (slide.subtitle) {
    pptxSlide.addText(slide.subtitle, {
      x: 0.7,
      y: 1.26,
      w: 11.9,
      h: 0.36,
      fontFace: FONT_MAIN,
      fontSize: 13,
      color: theme.muted,
      margin: 0,
    });
  }

  // Divider hairline
  pptxSlide.addShape(pptx.ShapeType.rect, {
    x: 0.7,
    y: 1.72,
    w: 11.933,
    h: 0.015,
    fill: { color: theme.surfaceBorder },
  });

  // Optional bottom highlight callout
  if (slide.highlight) {
    pptxSlide.addShape(pptx.ShapeType.roundRect, {
      x: 0.7,
      y: 6.32,
      w: 11.933,
      h: 0.54,
      rectRadius: 0.08,
      fill: { color: theme.surface },
      line: { color: theme.primary, pt: 1 },
    });
    pptxSlide.addShape(pptx.ShapeType.rect, {
      x: 0.7,
      y: 6.32,
      w: 0.1,
      h: 0.54,
      fill: { color: theme.primary },
      });
    pptxSlide.addText(slide.highlight, {
      x: 0.96,
      y: 6.35,
      w: 11.5,
      h: 0.48,
      fontFace: FONT_MAIN,
      fontSize: 12,
      bold: true,
      color: theme.text,
      valign: "middle",
      margin: 0,
    });
  }

  // Footer
  pptxSlide.addText(deckTitle, {
    x: 0.7,
    y: 7.02,
    w: 9.0,
    h: 0.3,
    fontFace: FONT_MAIN,
    fontSize: 9.5,
    color: theme.muted,
    margin: 0,
  });

  pptxSlide.addText(`${index + 1} / ${total}`, {
    x: 11.2,
    y: 7.02,
    w: 1.433,
    h: 0.3,
    fontFace: FONT_MAIN,
    fontSize: 9.5,
    bold: true,
    color: theme.muted,
    align: "right",
    margin: 0,
  });
}

function renderCoverSlide(
  pptx: PptxGenJS,
  pptxSlide: PptxGenJS.Slide,
  slide: Slide,
  theme: DeckTheme,
  deck: SlideDeck
): void {
  pptxSlide.background = { color: theme.coverBg };

  // Decorative right accent panel
  pptxSlide.addShape(pptx.ShapeType.rect, {
    x: 12.6,
    y: 0,
    w: 0.733,
    h: SLIDE_H,
    fill: { color: theme.primary },
  });

  pptxSlide.addShape(pptx.ShapeType.rect, {
    x: 12.35,
    y: 0,
    w: 0.16,
    h: SLIDE_H,
    fill: { color: theme.accent },
  });

  // Eyebrow badge
  if (slide.eyebrow) {
    pptxSlide.addText(slide.eyebrow.toUpperCase(), {
      x: 0.95,
      y: 1.65,
      w: 10.5,
      h: 0.36,
      fontFace: FONT_MAIN,
      fontSize: 12,
      bold: true,
      color: theme.primary,
      charSpacing: 2,
      margin: 0,
    });
  }

  // Accent bar
  pptxSlide.addShape(pptx.ShapeType.rect, {
    x: 0.95,
    y: 2.15,
    w: 1.1,
    h: 0.08,
    fill: { color: theme.primary },
  });

  // Title
  pptxSlide.addText(slide.title, {
    x: 0.95,
    y: 2.45,
    w: 10.6,
    h: 1.65,
    fontFace: FONT_MAIN,
    fontSize: 38,
    bold: true,
    color: theme.coverText,
    valign: "top",
    margin: 0,
  });

  // Subtitle
  if (slide.subtitle) {
    pptxSlide.addText(slide.subtitle, {
      x: 0.95,
      y: 4.25,
      w: 10.2,
      h: 0.85,
      fontFace: FONT_MAIN,
      fontSize: 18,
      color: theme.coverMuted,
      margin: 0,
    });
  }

  // Highlight metadata bar at bottom
  const footerLine = [slide.highlight, deck.author].filter(Boolean).join("   |   ");
  if (footerLine) {
    pptxSlide.addText(footerLine, {
      x: 0.95,
      y: 6.35,
      w: 10.6,
      h: 0.45,
      fontFace: FONT_MAIN,
      fontSize: 12,
      color: theme.coverMuted,
      margin: 0,
    });
  }
}

function renderBulletsSlide(
  pptx: PptxGenJS,
  pptxSlide: PptxGenJS.Slide,
  slide: Slide,
  theme: DeckTheme
): void {
  const bullets = slide.bullets ?? [];
  const maxItems = Math.min(bullets.length, 5);
  const startY = 2.02;
  const availH = slide.highlight ? 4.05 : 4.65;
  const rowGap = 0.18;
  const cardH = Math.min(1.02, (availH - rowGap * Math.max(0, maxItems - 1)) / Math.max(1, maxItems));

  bullets.slice(0, maxItems).forEach((text, i) => {
    const y = startY + i * (cardH + rowGap);

    pptxSlide.addShape(pptx.ShapeType.roundRect, {
      x: 0.7,
      y,
      w: 11.933,
      h: cardH,
      rectRadius: 0.08,
      fill: { color: theme.surface },
      line: { color: theme.surfaceBorder, pt: 1 },
    });

    pptxSlide.addShape(pptx.ShapeType.ellipse, {
      x: 0.95,
      y: y + cardH / 2 - 0.19,
      w: 0.38,
      h: 0.38,
      fill: { color: theme.primary },
      });

    pptxSlide.addText(String(i + 1), {
      x: 0.95,
      y: y + cardH / 2 - 0.19,
      w: 0.38,
      h: 0.38,
      fontFace: FONT_MAIN,
      fontSize: 12,
      bold: true,
      color: "FFFFFF",
      align: "center",
      valign: "middle",
      margin: 0,
    });

    pptxSlide.addText(text, {
      x: 1.52,
      y: y + 0.06,
      w: 10.85,
      h: cardH - 0.12,
      fontFace: FONT_MAIN,
      fontSize: 15,
      color: theme.text,
      valign: "middle",
      margin: 0,
    });
  });
}

function renderMetricsSlide(
  pptx: PptxGenJS,
  pptxSlide: PptxGenJS.Slide,
  slide: Slide,
  theme: DeckTheme
): void {
  const metrics = (slide.metrics ?? []).slice(0, 4);
  if (metrics.length === 0) return;

  const gap = 0.28;
  const totalW = 11.933;
  const cardW = (totalW - gap * (metrics.length - 1)) / metrics.length;
  const cardY = 2.15;
  const cardH = slide.highlight ? 3.75 : 4.25;

  metrics.forEach((m, i) => {
    const x = 0.7 + i * (cardW + gap);

    pptxSlide.addShape(pptx.ShapeType.roundRect, {
      x,
      y: cardY,
      w: cardW,
      h: cardH,
      rectRadius: 0.12,
      fill: { color: theme.surface },
      line: { color: theme.surfaceBorder, pt: 1 },
    });

    // Top color bar inside card
    pptxSlide.addShape(pptx.ShapeType.rect, {
      x: x + 0.24,
      y: cardY + 0.28,
      w: 0.65,
      h: 0.07,
      fill: { color: i % 2 === 0 ? theme.primary : theme.accent },
    });

    pptxSlide.addText(m.label, {
      x: x + 0.24,
      y: cardY + 0.52,
      w: cardW - 0.48,
      h: 0.42,
      fontFace: FONT_MAIN,
      fontSize: 13,
      bold: true,
      color: theme.muted,
      margin: 0,
    });

    pptxSlide.addText(m.value, {
      x: x + 0.24,
      y: cardY + 1.05,
      w: cardW - 0.48,
      h: 0.95,
      fontFace: FONT_MAIN,
      fontSize: metrics.length >= 4 ? 32 : 38,
      bold: true,
      color: i % 2 === 0 ? theme.primary : theme.accent,
      valign: "middle",
      margin: 0,
    });

    if (m.delta) {
      pptxSlide.addText(m.delta, {
        x: x + 0.24,
        y: cardY + 2.08,
        w: cardW - 0.48,
        h: 0.34,
        fontFace: FONT_MAIN,
        fontSize: 11.5,
        bold: true,
        color: theme.text,
        margin: 0,
      });
    }

    if (m.description) {
      pptxSlide.addText(m.description, {
        x: x + 0.24,
        y: cardY + 2.52,
        w: cardW - 0.48,
        h: cardH - 2.75,
        fontFace: FONT_MAIN,
        fontSize: 11.5,
        color: theme.muted,
        valign: "top",
        margin: 0,
      });
    }
  });
}

function renderTwoColumnSlide(
  pptx: PptxGenJS,
  pptxSlide: PptxGenJS.Slide,
  slide: Slide,
  theme: DeckTheme
): void {
  const columns = slide.columns ?? [
    { heading: "维度一", points: [] },
    { heading: "维度二", points: [] },
  ];

  const gap = 0.4;
  const colW = (11.933 - gap) / 2;
  const cardY = 2.05;
  const cardH = slide.highlight ? 4.0 : 4.55;

  columns.slice(0, 2).forEach((col, i) => {
    const x = 0.7 + i * (colW + gap);
    const barColor = i === 0 ? theme.muted : theme.primary;

    pptxSlide.addShape(pptx.ShapeType.roundRect, {
      x,
      y: cardY,
      w: colW,
      h: cardH,
      rectRadius: 0.1,
      fill: { color: theme.surface },
      line: { color: i === 1 ? theme.primary : theme.surfaceBorder, pt: i === 1 ? 1.5 : 1 },
    });

    pptxSlide.addShape(pptx.ShapeType.rect, {
      x,
      y: cardY,
      w: colW,
      h: 0.1,
      fill: { color: barColor },
    });

    pptxSlide.addText(col.heading, {
      x: x + 0.32,
      y: cardY + 0.28,
      w: colW - 0.64,
      h: 0.48,
      fontFace: FONT_MAIN,
      fontSize: 17,
      bold: true,
      color: i === 1 ? theme.primary : theme.text,
      margin: 0,
    });

    const bulletRows = col.points.map((pt) => ({
      text: pt,
      options: {
        bullet: true,
        paraSpaceAfter: 10,
        fontFace: FONT_MAIN,
        fontSize: 13.5,
        color: theme.text,
      },
    }));

    if (bulletRows.length > 0) {
      pptxSlide.addText(bulletRows, {
        x: x + 0.32,
        y: cardY + 0.9,
        w: colW - 0.64,
        h: cardH - 1.12,
        valign: "top",
        margin: 0,
      });
    }
  });
}

function renderTimelineSlide(
  pptx: PptxGenJS,
  pptxSlide: PptxGenJS.Slide,
  slide: Slide,
  theme: DeckTheme
): void {
  const steps = (slide.timeline ?? []).slice(0, 4);
  if (steps.length === 0) return;

  const gap = 0.26;
  const totalW = 11.933;
  const stepW = (totalW - gap * (steps.length - 1)) / steps.length;
  const lineY = 2.65;

  // Connecting horizontal track
  pptxSlide.addShape(pptx.ShapeType.rect, {
    x: 1.0,
    y: lineY,
    w: totalW - 0.6,
    h: 0.05,
    fill: { color: theme.surfaceBorder },
  });

  steps.forEach((st, i) => {
    const x = 0.7 + i * (stepW + gap);
    const nodeColor = i % 2 === 0 ? theme.primary : theme.accent;

    // Phase label above node
    pptxSlide.addText(st.phase, {
      x,
      y: 2.02,
      w: stepW,
      h: 0.34,
      fontFace: FONT_MAIN,
      fontSize: 11,
      bold: true,
      color: nodeColor,
      margin: 0,
    });

    // Milestone circle node
    pptxSlide.addShape(pptx.ShapeType.ellipse, {
      x: x + 0.14,
      y: lineY - 0.19,
      w: 0.42,
      h: 0.42,
      fill: { color: nodeColor },
      line: { color: theme.bg, pt: 2 },
    });

    pptxSlide.addText(String(i + 1), {
      x: x + 0.14,
      y: lineY - 0.19,
      w: 0.42,
      h: 0.42,
      fontFace: FONT_MAIN,
      fontSize: 12,
      bold: true,
      color: "FFFFFF",
      align: "center",
      valign: "middle",
      margin: 0,
    });

    // Step card below node
    const cardY = 3.12;
    const cardH = slide.highlight ? 2.9 : 3.45;

    pptxSlide.addShape(pptx.ShapeType.roundRect, {
      x,
      y: cardY,
      w: stepW,
      h: cardH,
      rectRadius: 0.1,
      fill: { color: theme.surface },
      line: { color: theme.surfaceBorder, pt: 1 },
    });

    pptxSlide.addText(st.title, {
      x: x + 0.22,
      y: cardY + 0.24,
      w: stepW - 0.44,
      h: 0.56,
      fontFace: FONT_MAIN,
      fontSize: 15,
      bold: true,
      color: theme.text,
      valign: "top",
      margin: 0,
    });

    pptxSlide.addText(st.detail, {
      x: x + 0.22,
      y: cardY + 0.9,
      w: stepW - 0.44,
      h: cardH - 1.1,
      fontFace: FONT_MAIN,
      fontSize: 12,
      color: theme.muted,
      valign: "top",
      margin: 0,
    });
  });
}

function renderClosingSlide(
  pptx: PptxGenJS,
  pptxSlide: PptxGenJS.Slide,
  slide: Slide,
  theme: DeckTheme
): void {
  pptxSlide.background = { color: theme.coverBg };

  pptxSlide.addShape(pptx.ShapeType.rect, {
    x: 0,
    y: 0,
    w: SLIDE_W,
    h: 0.12,
    fill: { color: theme.primary },
  });

  if (slide.eyebrow) {
    pptxSlide.addText(slide.eyebrow.toUpperCase(), {
      x: 0.95,
      y: 0.85,
      w: 11.4,
      h: 0.34,
      fontFace: FONT_MAIN,
      fontSize: 11.5,
      bold: true,
      color: theme.primary,
      charSpacing: 1.8,
      margin: 0,
    });
  }

  pptxSlide.addText(slide.title, {
    x: 0.95,
    y: 1.3,
    w: 11.4,
    h: 0.9,
    fontFace: FONT_MAIN,
    fontSize: 32,
    bold: true,
    color: theme.coverText,
    margin: 0,
  });

  if (slide.subtitle) {
    pptxSlide.addText(slide.subtitle, {
      x: 0.95,
      y: 2.25,
      w: 11.4,
      h: 0.45,
      fontFace: FONT_MAIN,
      fontSize: 15,
      color: theme.coverMuted,
      margin: 0,
    });
  }

  const actions = (slide.bullets ?? []).slice(0, 4);
  actions.forEach((act, i) => {
    const y = 3.0 + i * 0.78;
    pptxSlide.addShape(pptx.ShapeType.roundRect, {
      x: 0.95,
      y,
      w: 11.4,
      h: 0.62,
      rectRadius: 0.08,
      fill: { color: "1E293B" },
      line: { color: theme.primary, pt: 0.75 },
    });
    pptxSlide.addText(`0${i + 1}   ${act}`, {
      x: 1.2,
      y,
      w: 10.9,
      h: 0.62,
      fontFace: FONT_MAIN,
      fontSize: 14,
      color: theme.coverText,
      valign: "middle",
      margin: 0,
    });
  });

  if (slide.highlight) {
    pptxSlide.addText(slide.highlight, {
      x: 0.95,
      y: 6.38,
      w: 11.4,
      h: 0.5,
      fontFace: FONT_MAIN,
      fontSize: 15,
      bold: true,
      color: theme.primary,
      margin: 0,
    });
  }
}

/**
 * Export the structured SlideDeck JSON directly to a downloadable `.pptx` file in the browser.
 * Pure client-side via PptxGenJS — zero backend required.
 */
export async function exportDeckToPptx(deck: SlideDeck): Promise<string> {
  const theme = DECK_THEMES[deck.themeId] ?? DECK_THEMES[DEFAULT_THEME_ID];
  const pptx = new PptxGenJS();

  pptx.layout = "LAYOUT_WIDE";
  pptx.title = deck.title;
  pptx.subject = deck.subtitle;
  pptx.author = deck.author || "Anna AI PPT Studio";

  const total = deck.slides.length;

  deck.slides.forEach((slide, index) => {
    const pptxSlide = pptx.addSlide();
    pptxSlide.background = { color: theme.bg };

    if (slide.layout === "cover") {
      renderCoverSlide(pptx, pptxSlide, slide, theme, deck);
    } else if (slide.layout === "closing") {
      renderClosingSlide(pptx, pptxSlide, slide, theme);
    } else {
      addHeaderAndFooter(pptx, pptxSlide, slide, theme, index, total, deck.title);
      switch (slide.layout) {
        case "metrics":
          renderMetricsSlide(pptx, pptxSlide, slide, theme);
          break;
        case "two-column":
          renderTwoColumnSlide(pptx, pptxSlide, slide, theme);
          break;
        case "timeline":
          renderTimelineSlide(pptx, pptxSlide, slide, theme);
          break;
        case "bullets":
        default:
          renderBulletsSlide(pptx, pptxSlide, slide, theme);
          break;
      }
    }

    if (slide.notes) {
      pptxSlide.addNotes(slide.notes);
    }
  });

  const fileName = sanitizeFileName(deck.title);
  await pptx.writeFile({ fileName });
  return fileName;
}

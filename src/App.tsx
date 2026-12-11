import { useCallback, useEffect, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, X } from "lucide-react";
import { DECK_THEMES, DEFAULT_THEME_ID } from "./constants/themes";
import { Header } from "./components/Header";
import { OutlineEditor } from "./components/OutlineEditor";
import { PresentationOverlay } from "./components/PresentationOverlay";
import { StudioStep } from "./components/StudioStep";
import { TopicStep } from "./components/TopicStep";
import {
  connectAnnaRuntime,
  updateAnnaWindowTitle,
  type HostConnectionState,
} from "./services/annaRuntime";
import {
  generateDeckFromOutline,
  generateOutline,
  IS_MOCK_MODE,
  refineSlideWithAI,
} from "./services/llmClient";
import { exportDeckToPptx } from "./services/pptxExporter";
import { clearDraft, loadDraft, saveDraft } from "./services/storageService";
import type {
  DeckThemeId,
  PresentationOutline,
  SlideDeck,
  WorkflowStep,
} from "./types/slide";

const DEFAULT_TOPIC = "";
const DEFAULT_AUDIENCE = "企业 CTO 与业务负责人";
const DEFAULT_STYLE = "专业商务 · 数据驱动";

export default function App() {
  const [hostState, setHostState] = useState<HostConnectionState>("connecting");
  const [step, setStep] = useState<WorkflowStep>("topic");

  const [topic, setTopic] = useState(DEFAULT_TOPIC);
  const [audience, setAudience] = useState(DEFAULT_AUDIENCE);
  const [style, setStyle] = useState(DEFAULT_STYLE);
  const [slideCount, setSlideCount] = useState(6);
  const [themeId, setThemeId] = useState<DeckThemeId>(DEFAULT_THEME_ID);

  const [outline, setOutline] = useState<PresentationOutline | null>(null);
  const [deck, setDeck] = useState<SlideDeck | null>(null);
  const [selectedSlideIndex, setSelectedSlideIndex] = useState(0);

  const [isGeneratingOutline, setIsGeneratingOutline] = useState(false);
  const [isGeneratingDeck, setIsGeneratingDeck] = useState(false);
  const [isRefiningSlide, setIsRefiningSlide] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isPresenting, setIsPresenting] = useState(false);
  const [uiTheme, setUiTheme] = useState<"dark" | "light">(() => {
    if (typeof document !== "undefined" && document.documentElement.dataset.theme === "dark") {
      return "dark";
    }
    return "light";
  });
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const hydratedRef = useRef(false);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3000);
  }, []);

  const applyEntryPayload = useCallback(
    (payload: Record<string, unknown> | null | undefined) => {
      if (!payload) return;
      if (typeof payload.topic === "string" && payload.topic.trim()) {
        setTopic(payload.topic.trim());
        setStep("topic");
      }
      if (typeof payload.audience === "string" && payload.audience.trim()) {
        setAudience(payload.audience.trim());
      }
      if (typeof payload.style === "string" && payload.style.trim()) {
        setStyle(payload.style.trim());
      }
    },
    []
  );

  useEffect(() => {
    let unsubscribePayload: (() => void) | undefined;

    (async () => {
      const conn = await connectAnnaRuntime();
      setHostState(conn.state);

      const saved = await loadDraft();
      if (saved) {
        setTopic(saved.topic || DEFAULT_TOPIC);
        setAudience(saved.audience || DEFAULT_AUDIENCE);
        setStyle(saved.style || DEFAULT_STYLE);
        setSlideCount(saved.slideCount || 6);
        const restoredTheme =
          saved.themeId && saved.themeId in DECK_THEMES
            ? saved.themeId
            : DEFAULT_THEME_ID;
        setThemeId(restoredTheme);
        if (saved.outline) setOutline(saved.outline);
        if (saved.deck) {
          setDeck({
            ...saved.deck,
            themeId:
              saved.deck.themeId in DECK_THEMES
                ? saved.deck.themeId
                : restoredTheme,
          });
        }
        if (saved.step === "studio" && saved.deck) {
          setStep("studio");
        } else if (saved.step === "outline" && saved.outline) {
          setStep("outline");
        }
      }

      if (conn.runtime) {
        applyEntryPayload(conn.runtime.entryPayload);
        unsubscribePayload = conn.runtime.on("entry_payload", (payload) => {
          applyEntryPayload(payload);
        });
      }

      hydratedRef.current = true;
    })();

    return () => {
      unsubscribePayload?.();
    };
  }, [applyEntryPayload]);

  useEffect(() => {
    if (!hydratedRef.current) return;
    const timer = window.setTimeout(() => {
      void saveDraft({
        step,
        topic,
        audience,
        style,
        slideCount,
        themeId,
        outline,
        deck,
        updatedAt: new Date().toISOString(),
      });
    }, 500);
    return () => window.clearTimeout(timer);
  }, [step, topic, audience, style, slideCount, themeId, outline, deck]);

  useEffect(() => {
    const title = deck?.title || outline?.title;
    if (title) {
      void updateAnnaWindowTitle(title.slice(0, 32));
    }
  }, [deck?.title, outline?.title]);

  const handleGenerateOutline = async () => {
    setErrorMessage(null);
    setIsGeneratingOutline(true);

    try {
      const res = await generateOutline({
        topic: topic.trim(),
        audience: audience.trim(),
        style: style.trim(),
        slideCount,
      });
      setOutline(res.outline);
      setStep("outline");
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "生成大纲失败");
    } finally {
      setIsGeneratingOutline(false);
    }
  };

  const handleGenerateDeck = async () => {
    if (!outline) return;
    setErrorMessage(null);
    setIsGeneratingDeck(true);

    try {
      const res = await generateDeckFromOutline({ outline, themeId });
      setDeck(res.deck);
      setSelectedSlideIndex(0);
      setStep("studio");
      if (res.meta.truncated) {
        setErrorMessage("输出较长已达上限，建议检查末尾页面内容。");
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "生成幻灯片失败");
    } finally {
      setIsGeneratingDeck(false);
    }
  };

  const handleRefineSlide = async (slideIndex: number, instruction: string) => {
    if (!deck) return;
    const targetSlide = deck.slides[slideIndex];
    if (!targetSlide) return;

    setErrorMessage(null);
    setIsRefiningSlide(true);
    try {
      const res = await refineSlideWithAI({
        deckTitle: deck.title,
        slide: targetSlide,
        instruction,
      });
      const nextSlides = deck.slides.map((s, idx) =>
        idx === slideIndex ? res.slide : s
      );
      setDeck({ ...deck, slides: nextSlides });
      showToast("已优化当前页");
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "润色失败");
    } finally {
      setIsRefiningSlide(false);
    }
  };

  const handleExportPptx = async () => {
    if (!deck || isExporting) return;
    setErrorMessage(null);
    setIsExporting(true);
    try {
      const fileName = await exportDeckToPptx(deck);
      showToast(`已导出 ${fileName}`);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? `导出失败：${err.message}` : "导出失败"
      );
    } finally {
      setIsExporting(false);
    }
  };

  const handleResetWorkspace = async () => {
    await clearDraft();
    setTopic("");
    setOutline(null);
    setDeck(null);
    setSelectedSlideIndex(0);
    setStep("topic");
    setErrorMessage(null);
  };

  const toggleUiTheme = useCallback(() => {
    setUiTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      try {
        window.localStorage.setItem("slidecraft_ui_theme", next);
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  return (
    <div className="flex h-full flex-col overflow-hidden bg-[#FAFAFA] text-[#09090B] dark:bg-[#09090B] dark:text-[#FAFAFA]">
      <Header
        step={step}
        hasOutline={Boolean(outline)}
        hasDeck={Boolean(deck)}
        isMockMode={IS_MOCK_MODE}
        hostState={hostState}
        isExporting={isExporting}
        uiTheme={uiTheme}
        onToggleUiTheme={toggleUiTheme}
        onStepChange={setStep}
        onExportPptx={handleExportPptx}
        onResetWorkspace={handleResetWorkspace}
        onStartPresent={() => setIsPresenting(true)}
      />

      {errorMessage && (
        <div className="mx-auto mt-2 flex max-w-2xl shrink-0 items-center justify-between gap-3 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-1.5 text-xs text-rose-700 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-200">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            className="rounded-lg p-0.5 hover:bg-rose-100 dark:hover:bg-rose-900/50"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        {step === "topic" && (
          <TopicStep
            topic={topic}
            style={style}
            slideCount={slideCount}
            themeId={themeId}
            isGenerating={isGeneratingOutline}
            onTopicChange={setTopic}
            onAudienceChange={setAudience}
            onStyleChange={setStyle}
            onSlideCountChange={setSlideCount}
            onThemeChange={(nextTheme) => {
              setThemeId(nextTheme);
              if (deck) setDeck({ ...deck, themeId: nextTheme });
            }}
            onGenerateOutline={handleGenerateOutline}
          />
        )}

        {step === "outline" && outline && (
          <OutlineEditor
            outline={outline}
            themeId={themeId}
            isGeneratingDeck={isGeneratingDeck}
            onChange={setOutline}
            onBackToTopic={() => setStep("topic")}
            onGenerateDeck={handleGenerateDeck}
          />
        )}

        {step === "studio" && deck && (
          <StudioStep
            deck={deck}
            selectedIndex={selectedSlideIndex}
            isRefining={isRefiningSlide}
            onSelectIndex={setSelectedSlideIndex}
            onDeckChange={(nextDeck) => {
              setDeck(nextDeck);
              setThemeId(nextDeck.themeId);
            }}
            onRefineSlide={handleRefineSlide}
          />
        )}
      </div>

      {isPresenting && deck && (
        <PresentationOverlay
          deck={deck}
          currentIndex={selectedSlideIndex}
          onIndexChange={setSelectedSlideIndex}
          onClose={() => setIsPresenting(false)}
        />
      )}

      {toastMessage && (
        <div className="shadow-subtle fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-lg bg-[#18181B] px-3.5 py-2 text-xs font-medium text-white dark:bg-[#FAFAFA] dark:text-[#09090B]">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400 dark:text-emerald-600" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

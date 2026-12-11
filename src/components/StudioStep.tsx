import { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  CopyPlus,
  Plus,
  StickyNote,
  Trash2,
} from "lucide-react";
import type { DeckThemeId, Slide, SlideDeck } from "../types/slide";
import { SlideInspector } from "./SlideInspector";
import { SlidePreview } from "./SlidePreview";

interface StudioStepProps {
  deck: SlideDeck;
  selectedIndex: number;
  isRefining: boolean;
  onSelectIndex: (index: number) => void;
  onDeckChange: (nextDeck: SlideDeck) => void;
  onRefineSlide: (slideIndex: number, instruction: string) => Promise<void>;
}

export function StudioStep({
  deck,
  selectedIndex,
  isRefining,
  onSelectIndex,
  onDeckChange,
  onRefineSlide,
}: StudioStepProps) {
  const [showNotes, setShowNotes] = useState(false);

  const safeIndex = Math.min(Math.max(0, selectedIndex), deck.slides.length - 1);
  const currentSlide = deck.slides[safeIndex];

  // Keyboard navigation in Studio when not editing an input/textarea
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        if (safeIndex < deck.slides.length - 1) {
          e.preventDefault();
          onSelectIndex(safeIndex + 1);
        }
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        if (safeIndex > 0) {
          e.preventDefault();
          onSelectIndex(safeIndex - 1);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [safeIndex, deck.slides.length, onSelectIndex]);

  const handleUpdateSlide = (nextSlide: Slide) => {
    const nextSlides = deck.slides.map((s, idx) =>
      idx === safeIndex ? nextSlide : s
    );
    onDeckChange({ ...deck, slides: nextSlides });
  };

  const handleChangeTheme = (themeId: DeckThemeId) => {
    onDeckChange({ ...deck, themeId });
  };

  const handleAddSlide = () => {
    const newSlide: Slide = {
      id: `slide-${Date.now()}`,
      layout: "bullets",
      eyebrow: String(deck.slides.length + 1).padStart(2, "0"),
      title: "新幻灯片",
      subtitle: "",
      bullets: ["要点 1", "要点 2", "要点 3"],
      notes: "",
    };
    const nextSlides = [...deck.slides];
    nextSlides.splice(safeIndex + 1, 0, newSlide);
    onDeckChange({ ...deck, slides: nextSlides });
    onSelectIndex(safeIndex + 1);
  };

  const handleDuplicateSlide = () => {
    const copy: Slide = {
      ...JSON.parse(JSON.stringify(currentSlide)),
      id: `slide-${Date.now()}`,
      title: `${currentSlide.title} (副本)`,
    };
    const nextSlides = [...deck.slides];
    nextSlides.splice(safeIndex + 1, 0, copy);
    onDeckChange({ ...deck, slides: nextSlides });
    onSelectIndex(safeIndex + 1);
  };

  const handleDeleteSlide = () => {
    if (deck.slides.length <= 1) return;
    const nextSlides = deck.slides.filter((_, idx) => idx !== safeIndex);
    onDeckChange({ ...deck, slides: nextSlides });
    onSelectIndex(Math.max(0, safeIndex - 1));
  };

  const handleMoveSlide = (direction: -1 | 1) => {
    const target = safeIndex + direction;
    if (target < 0 || target >= deck.slides.length) return;
    const nextSlides = [...deck.slides];
    const [removed] = nextSlides.splice(safeIndex, 1);
    nextSlides.splice(target, 0, removed);
    onDeckChange({ ...deck, slides: nextSlides });
    onSelectIndex(target);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden lg:flex-row">
      {/* Left Thumbnail Sidebar: Pure white + 1px #E4E4E7 divider */}
      <aside className="flex shrink-0 flex-col border-b border-[#E4E4E7] bg-white dark:border-[#27272A] dark:bg-[#18181B] lg:w-48 lg:border-b-0 lg:border-r">
        <div className="flex gap-2 overflow-x-auto p-3 lg:flex-1 lg:flex-col lg:overflow-y-auto lg:overflow-x-hidden">
          {deck.slides.map((slide, idx) => {
            const active = idx === safeIndex;
            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => onSelectIndex(idx)}
                className="group flex w-36 shrink-0 items-start gap-2 text-left outline-none lg:w-full"
              >
                <span
                  className={`mt-1 w-4 shrink-0 font-mono text-[11px] font-medium ${
                    active
                      ? "text-[#09090B] dark:text-[#FAFAFA]"
                      : "text-[#71717A]"
                  }`}
                >
                  {idx + 1}
                </span>
                <div
                  className={`pointer-events-none flex-1 overflow-hidden rounded-lg border transition-colors ${
                    active
                      ? "border-[#18181B] ring-2 ring-[#18181B] ring-offset-2 ring-offset-white dark:border-[#FAFAFA] dark:ring-[#FAFAFA] dark:ring-offset-[#18181B]"
                      : "border-[#E4E4E7] opacity-85 group-hover:border-[#D4D4D8] group-hover:opacity-100 dark:border-[#27272A]"
                  }`}
                >
                  <SlidePreview
                    slide={slide}
                    themeId={deck.themeId}
                    deckTitle={deck.title}
                    author={deck.author}
                    index={idx}
                    total={deck.slides.length}
                    compact
                  />
                </div>
              </button>
            );
          })}

          <button
            type="button"
            onClick={handleAddSlide}
            className="flex h-20 w-32 shrink-0 items-center justify-center rounded-xl border border-dashed border-[#D4D4D8] text-[#71717A] transition-colors hover:border-[#A1A1AA] hover:bg-[#FAFAFA] hover:text-[#09090B] dark:border-[#27272A] dark:hover:bg-[#27272A] dark:hover:text-[#FAFAFA] lg:ml-6 lg:h-11 lg:w-auto"
            title="新增一页"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </aside>

      {/* Center Stage: Flat #F4F4F5 surround framing the 16:9 slide */}
      <main className="group/stage relative flex min-h-0 flex-1 flex-col items-center justify-center overflow-y-auto bg-[#F4F4F5] p-6 dark:bg-[#09090B] sm:p-10">
        <div className="relative w-full max-w-4xl">
          {/* Quick side prev/next arrows on stage */}
          {safeIndex > 0 && (
            <button
              type="button"
              onClick={() => onSelectIndex(safeIndex - 1)}
              aria-label="上一页"
              className="shadow-subtle absolute -left-4 top-1/2 z-20 -translate-y-1/2 rounded-lg border border-[#E4E4E7] bg-white p-2 text-[#52525B] opacity-0 transition-opacity hover:border-[#D4D4D8] hover:text-[#09090B] group-hover/stage:opacity-100 dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#A1A1AA] dark:hover:text-[#FAFAFA]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          )}
          {safeIndex < deck.slides.length - 1 && (
            <button
              type="button"
              onClick={() => onSelectIndex(safeIndex + 1)}
              aria-label="下一页"
              className="shadow-subtle absolute -right-4 top-1/2 z-20 -translate-y-1/2 rounded-lg border border-[#E4E4E7] bg-white p-2 text-[#52525B] opacity-0 transition-opacity hover:border-[#D4D4D8] hover:text-[#09090B] group-hover/stage:opacity-100 dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#A1A1AA] dark:hover:text-[#FAFAFA]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          )}

          {/* Click right 75% to advance, left 25% to go back */}
          <div
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const ratioX = (e.clientX - rect.left) / rect.width;
              if (ratioX < 0.25) {
                if (safeIndex > 0) onSelectIndex(safeIndex - 1);
              } else if (safeIndex < deck.slides.length - 1) {
                onSelectIndex(safeIndex + 1);
              }
            }}
            className="cursor-pointer select-none"
            title="点击右侧进入下一页，点击左侧返回上一页"
          >
            <SlidePreview
              slide={currentSlide}
              themeId={deck.themeId}
              deckTitle={deck.title}
              author={deck.author}
              index={safeIndex}
              total={deck.slides.length}
            />
          </div>

          {showNotes && (
            <div className="shadow-subtle mt-3 rounded-xl border border-[#E4E4E7] bg-white p-3 dark:border-[#27272A] dark:bg-[#18181B]">
              <textarea
                rows={2}
                value={currentSlide.notes ?? ""}
                onChange={(e) =>
                  handleUpdateSlide({ ...currentSlide, notes: e.target.value })
                }
                placeholder="输入演讲者备注（导出 PPT 时自动附带）..."
                className="w-full resize-none bg-transparent text-xs leading-relaxed text-[#09090B] placeholder:text-[#71717A] outline-none dark:text-[#FAFAFA]"
              />
            </div>
          )}
        </div>

        {/* Clean restrained stage toolbar */}
        <div className="shadow-subtle mt-5 inline-flex items-center gap-1 rounded-xl border border-[#E4E4E7] bg-white p-1 dark:border-[#27272A] dark:bg-[#18181B]">
          <button
            type="button"
            disabled={safeIndex === 0}
            onClick={() => onSelectIndex(safeIndex - 1)}
            className="rounded-lg p-1.5 text-[#71717A] transition-colors hover:bg-[#F4F4F5] hover:text-[#09090B] disabled:opacity-30 dark:hover:bg-[#27272A] dark:hover:text-[#FAFAFA]"
            title="上一页"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="px-2 font-mono text-xs font-medium text-[#09090B] dark:text-[#FAFAFA]">
            {safeIndex + 1} / {deck.slides.length}
          </span>
          <button
            type="button"
            disabled={safeIndex === deck.slides.length - 1}
            onClick={() => onSelectIndex(safeIndex + 1)}
            className="rounded-lg p-1.5 text-[#71717A] transition-colors hover:bg-[#F4F4F5] hover:text-[#09090B] disabled:opacity-30 dark:hover:bg-[#27272A] dark:hover:text-[#FAFAFA]"
            title="下一页"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          <span className="mx-1 h-4 w-px bg-[#E4E4E7] dark:bg-[#27272A]" />

          <button
            type="button"
            disabled={safeIndex === 0}
            onClick={() => handleMoveSlide(-1)}
            title="前移"
            className="rounded-lg p-1.5 text-[#71717A] transition-colors hover:bg-[#F4F4F5] hover:text-[#09090B] disabled:opacity-30 dark:hover:bg-[#27272A] dark:hover:text-[#FAFAFA]"
          >
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={safeIndex === deck.slides.length - 1}
            onClick={() => handleMoveSlide(1)}
            title="后移"
            className="rounded-lg p-1.5 text-[#71717A] transition-colors hover:bg-[#F4F4F5] hover:text-[#09090B] disabled:opacity-30 dark:hover:bg-[#27272A] dark:hover:text-[#FAFAFA]"
          >
            <ArrowDown className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleDuplicateSlide}
            title="复制当前页"
            className="rounded-lg p-1.5 text-[#71717A] transition-colors hover:bg-[#F4F4F5] hover:text-[#09090B] dark:hover:bg-[#27272A] dark:hover:text-[#FAFAFA]"
          >
            <CopyPlus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setShowNotes((v) => !v)}
            title="演讲者备注"
            className={`rounded-lg p-1.5 transition-colors ${
              showNotes
                ? "bg-[#18181B] text-white dark:bg-[#FAFAFA] dark:text-[#09090B]"
                : "text-[#71717A] hover:bg-[#F4F4F5] hover:text-[#09090B] dark:hover:bg-[#27272A] dark:hover:text-[#FAFAFA]"
            }`}
          >
            <StickyNote className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={deck.slides.length <= 1}
            onClick={handleDeleteSlide}
            title="删除当前页"
            className="rounded-lg p-1.5 text-[#71717A] transition-colors hover:bg-[#F4F4F5] hover:text-rose-600 disabled:opacity-30 dark:hover:bg-[#27272A]"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </main>

      {/* Right Inspector */}
      <SlideInspector
        deck={deck}
        slide={currentSlide}
        isRefining={isRefining}
        onUpdateSlide={handleUpdateSlide}
        onChangeTheme={handleChangeTheme}
        onApplyRawDeck={onDeckChange}
        onRefineSlide={(instruction) => onRefineSlide(safeIndex, instruction)}
      />
    </div>
  );
}

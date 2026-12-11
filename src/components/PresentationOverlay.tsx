import { useEffect } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { SlideDeck } from "../types/slide";
import { SlidePreview } from "./SlidePreview";

interface PresentationOverlayProps {
  deck: SlideDeck;
  currentIndex: number;
  onIndexChange: (index: number) => void;
  onClose: () => void;
}

/**
 * Fullscreen presentation player with:
 * - Click right 75% of slide → next slide, click left 25% → previous slide
 * - Side hover arrow buttons
 * - Keyboard ← / → / Space / PageUp / PageDown / ESC
 */
export function PresentationOverlay({
  deck,
  currentIndex,
  onIndexChange,
  onClose,
}: PresentationOverlayProps) {
  const safeIndex = Math.min(Math.max(0, currentIndex), deck.slides.length - 1);
  const currentSlide = deck.slides[safeIndex];
  const hasPrev = safeIndex > 0;
  const hasNext = safeIndex < deck.slides.length - 1;

  const goPrev = () => {
    if (hasPrev) onIndexChange(safeIndex - 1);
  };

  const goNext = () => {
    if (hasNext) onIndexChange(safeIndex + 1);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (
        e.key === "ArrowRight" ||
        e.key === "ArrowDown" ||
        e.key === " " ||
        e.key === "PageDown"
      ) {
        e.preventDefault();
        if (safeIndex < deck.slides.length - 1) onIndexChange(safeIndex + 1);
      } else if (
        e.key === "ArrowLeft" ||
        e.key === "ArrowUp" ||
        e.key === "PageUp"
      ) {
        e.preventDefault();
        if (safeIndex > 0) onIndexChange(safeIndex - 1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [safeIndex, deck.slides.length, onIndexChange, onClose]);

  const handleSlideClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratioX = (e.clientX - rect.left) / rect.width;
    if (ratioX < 0.25) {
      goPrev();
    } else {
      goNext();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#09090B] p-6">
      <button
        type="button"
        onClick={onClose}
        className="fixed right-5 top-5 z-20 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#27272A] bg-[#18181B] text-white/80 transition-colors hover:bg-[#27272A] hover:text-white"
        title="退出放映 (ESC)"
      >
        <X className="h-4 w-4" />
      </button>

      {/* Left / Right Side Navigation Buttons */}
      {hasPrev && (
        <button
          type="button"
          onClick={goPrev}
          aria-label="上一页"
          className="fixed left-5 top-1/2 z-20 -translate-y-1/2 rounded-lg border border-[#27272A] bg-[#18181B]/90 p-2.5 text-white/80 transition-colors hover:bg-[#27272A] hover:text-white"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
      )}
      {hasNext && (
        <button
          type="button"
          onClick={goNext}
          aria-label="下一页"
          className="fixed right-5 top-1/2 z-20 -translate-y-1/2 rounded-lg border border-[#27272A] bg-[#18181B]/90 p-2.5 text-white/80 transition-colors hover:bg-[#27272A] hover:text-white"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      )}

      {/* Clickable 16:9 Presentation Canvas */}
      <div
        onClick={handleSlideClick}
        className="w-full max-w-6xl cursor-pointer select-none"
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

      {/* Bottom Playback HUD */}
      <div className="fixed bottom-5 z-20 inline-flex items-center gap-2 rounded-xl border border-[#27272A] bg-[#18181B] px-2.5 py-1.5 text-white">
        <button
          type="button"
          disabled={!hasPrev}
          onClick={goPrev}
          className="rounded-lg p-1.5 transition-colors hover:bg-[#27272A] disabled:opacity-30"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <span className="font-mono text-xs font-medium">
          {String(safeIndex + 1).padStart(2, "0")} / {String(deck.slides.length).padStart(2, "0")}
        </span>
        <button
          type="button"
          disabled={!hasNext}
          onClick={goNext}
          className="rounded-lg p-1.5 transition-colors hover:bg-[#27272A] disabled:opacity-30"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

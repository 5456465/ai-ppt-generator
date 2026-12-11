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
 * Fullscreen Keynote / Pitch-style presentation player with keyboard navigation.
 */
export function PresentationOverlay({
  deck,
  currentIndex,
  onIndexChange,
  onClose,
}: PresentationOverlayProps) {
  const safeIndex = Math.min(Math.max(0, currentIndex), deck.slides.length - 1);
  const currentSlide = deck.slides[safeIndex];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowRight" || e.key === " " || e.key === "PageDown") {
        e.preventDefault();
        if (safeIndex < deck.slides.length - 1) onIndexChange(safeIndex + 1);
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        if (safeIndex > 0) onIndexChange(safeIndex - 1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [safeIndex, deck.slides.length, onIndexChange, onClose]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/95 p-6 backdrop-blur-md">
      <button
        type="button"
        onClick={onClose}
        className="fixed right-5 top-5 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#18181B] text-white/80 transition-colors hover:bg-[#27272A] hover:text-white"
        title="退出放映 (ESC)"
      >
        <X className="h-5 w-5" />
      </button>

      <div className="w-full max-w-6xl">
        <SlidePreview
          slide={currentSlide}
          themeId={deck.themeId}
          deckTitle={deck.title}
          author={deck.author}
          index={safeIndex}
          total={deck.slides.length}
        />
      </div>

      {/* Playback HUD */}
      <div className="fixed bottom-6 inline-flex items-center gap-2 rounded-xl border border-[#27272A] bg-[#18181B] px-2.5 py-1.5 text-white">
        <button
          type="button"
          disabled={safeIndex === 0}
          onClick={() => onIndexChange(safeIndex - 1)}
          className="rounded-lg p-1.5 transition-colors hover:bg-[#27272A] disabled:opacity-30"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <span className="font-mono text-xs font-medium">
          {String(safeIndex + 1).padStart(2, "0")} / {String(deck.slides.length).padStart(2, "0")}
        </span>
        <button
          type="button"
          disabled={safeIndex === deck.slides.length - 1}
          onClick={() => onIndexChange(safeIndex + 1)}
          className="rounded-lg p-1.5 transition-colors hover:bg-[#27272A] disabled:opacity-30"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

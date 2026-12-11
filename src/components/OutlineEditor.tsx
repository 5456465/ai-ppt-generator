import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Loader2,
  Plus,
  Trash2,
} from "lucide-react";
import { DECK_THEMES, DEFAULT_THEME_ID, LAYOUT_LABELS } from "../constants/themes";
import type {
  DeckThemeId,
  OutlineItem,
  PresentationOutline,
  SlideLayout,
} from "../types/slide";

interface OutlineEditorProps {
  outline: PresentationOutline;
  themeId: DeckThemeId;
  isGeneratingDeck: boolean;
  onChange: (next: PresentationOutline) => void;
  onBackToTopic: () => void;
  onGenerateDeck: () => void;
}

const ALL_LAYOUTS: SlideLayout[] = [
  "cover",
  "bullets",
  "metrics",
  "two-column",
  "timeline",
  "closing",
];

export function OutlineEditor({
  outline,
  themeId,
  isGeneratingDeck,
  onChange,
  onBackToTopic,
  onGenerateDeck,
}: OutlineEditorProps) {
  const activeTheme = DECK_THEMES[themeId] ?? DECK_THEMES[DEFAULT_THEME_ID];

  const updateItem = (index: number, patch: Partial<OutlineItem>) => {
    const nextItems = outline.items.map((item, idx) =>
      idx === index ? { ...item, ...patch } : item
    );
    onChange({ ...outline, items: nextItems });
  };

  const moveItem = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= outline.items.length) return;
    const nextItems = [...outline.items];
    const [removed] = nextItems.splice(index, 1);
    nextItems.splice(target, 0, removed);
    onChange({ ...outline, items: nextItems });
  };

  const removeItem = (index: number) => {
    if (outline.items.length <= 2) return;
    onChange({
      ...outline,
      items: outline.items.filter((_, idx) => idx !== index),
    });
  };

  const addItem = () => {
    const newItem: OutlineItem = {
      id: `outline-${Date.now()}`,
      title: "新章节",
      layout: "bullets",
      summary: "",
      keyPoints: ["要点 1", "要点 2"],
    };
    const lastIsClosing =
      outline.items[outline.items.length - 1]?.layout === "closing";
    const nextItems = [...outline.items];
    if (lastIsClosing) {
      nextItems.splice(nextItems.length - 1, 0, newItem);
    } else {
      nextItems.push(newItem);
    }
    onChange({ ...outline, items: nextItems });
  };

  const updateKeyPoint = (itemIdx: number, pointIdx: number, value: string) => {
    const item = outline.items[itemIdx];
    const nextPoints = item.keyPoints.map((pt, i) =>
      i === pointIdx ? value : pt
    );
    updateItem(itemIdx, { keyPoints: nextPoints });
  };

  const addKeyPoint = (itemIdx: number) => {
    const item = outline.items[itemIdx];
    updateItem(itemIdx, { keyPoints: [...item.keyPoints, ""] });
  };

  const removeKeyPoint = (itemIdx: number, pointIdx: number) => {
    const item = outline.items[itemIdx];
    updateItem(itemIdx, {
      keyPoints: item.keyPoints.filter((_, i) => i !== pointIdx),
    });
  };

  return (
    <div className="relative flex flex-1 flex-col bg-[#FAFAFA] dark:bg-[#09090B]">
      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-5 pb-28 pt-7 sm:px-6">
        <button
          type="button"
          disabled={isGeneratingDeck}
          onClick={onBackToTopic}
          className="mb-4 inline-flex w-fit items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-[#71717A] transition-colors hover:bg-[#F4F4F5] hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:bg-[#18181B] dark:hover:text-[#FAFAFA]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          返回
        </button>

        <input
          type="text"
          value={outline.title}
          onChange={(e) => onChange({ ...outline, title: e.target.value })}
          className="w-full rounded-lg bg-transparent text-2xl font-semibold tracking-tight text-[#09090B] outline-none placeholder:text-[#71717A] dark:text-[#FAFAFA]"
          placeholder="演示标题"
        />
        <input
          type="text"
          value={outline.subtitle}
          onChange={(e) => onChange({ ...outline, subtitle: e.target.value })}
          className="mt-1 w-full rounded-lg bg-transparent text-sm text-[#71717A] outline-none placeholder:text-[#A1A1AA] dark:text-[#A1A1AA]"
          placeholder="副标题"
        />

        {/* Chronicle / Notion style pure white cards with 8px spacing */}
        <div className="mt-6 space-y-2">
          {outline.items.map((item, idx) => (
            <div
              key={item.id}
              className="shadow-subtle group rounded-xl border border-[#E4E4E7] bg-white p-4 transition-colors hover:border-[#D4D4D8] dark:border-[#27272A] dark:bg-[#18181B] dark:hover:border-[#3F3F46]"
            >
              <div className="flex items-center gap-2.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#F4F4F5] font-mono text-[11px] font-semibold text-[#09090B] dark:bg-[#27272A] dark:text-[#FAFAFA]">
                  {idx + 1}
                </span>

                <input
                  type="text"
                  value={item.title}
                  onChange={(e) => updateItem(idx, { title: e.target.value })}
                  className="min-w-0 flex-1 bg-transparent text-sm font-semibold text-[#09090B] outline-none dark:text-[#FAFAFA]"
                  placeholder="页面标题"
                />

                <select
                  aria-label="版式"
                  value={item.layout}
                  onChange={(e) =>
                    updateItem(idx, { layout: e.target.value as SlideLayout })
                  }
                  className="cursor-pointer rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 py-1 text-xs font-medium text-[#52525B] outline-none transition-colors hover:border-[#D4D4D8] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]"
                >
                  {ALL_LAYOUTS.map((l) => (
                    <option key={l} value={l}>
                      {LAYOUT_LABELS[l]}
                    </option>
                  ))}
                </select>

                <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveItem(idx, -1)}
                    className="rounded-lg p-1 text-[#71717A] hover:bg-[#F4F4F5] hover:text-[#09090B] disabled:opacity-30 dark:hover:bg-[#27272A] dark:hover:text-[#FAFAFA]"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === outline.items.length - 1}
                    onClick={() => moveItem(idx, 1)}
                    className="rounded-lg p-1 text-[#71717A] hover:bg-[#F4F4F5] hover:text-[#09090B] disabled:opacity-30 dark:hover:bg-[#27272A] dark:hover:text-[#FAFAFA]"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={outline.items.length <= 2}
                    onClick={() => removeItem(idx)}
                    className="rounded-lg p-1 text-[#71717A] hover:bg-[#F4F4F5] hover:text-rose-600 disabled:opacity-30 dark:hover:bg-[#27272A]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="mt-2.5 space-y-1 pl-8">
                {item.keyPoints.map((pt, ptIdx) => (
                  <div
                    key={ptIdx}
                    className="group/pt flex items-center gap-2"
                  >
                    <span className="h-1 w-1 shrink-0 rounded-full bg-[#A1A1AA]" />
                    <input
                      type="text"
                      value={pt}
                      onChange={(e) =>
                        updateKeyPoint(idx, ptIdx, e.target.value)
                      }
                      placeholder="输入要点..."
                      className="flex-1 bg-transparent py-0.5 text-[13px] text-[#52525B] outline-none placeholder:text-[#A1A1AA] focus:text-[#09090B] dark:text-[#A1A1AA] dark:focus:text-[#FAFAFA]"
                    />
                    <button
                      type="button"
                      onClick={() => removeKeyPoint(idx, ptIdx)}
                      className="rounded-lg p-1 text-[#A1A1AA] opacity-0 transition-opacity hover:text-rose-600 group-hover/pt:opacity-100"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() => addKeyPoint(idx)}
                  className="inline-flex items-center gap-1 pt-1 text-xs font-medium text-[#71717A] opacity-0 transition-opacity hover:text-[#09090B] group-hover:opacity-100 dark:hover:text-[#FAFAFA]"
                >
                  <Plus className="h-3 w-3" />
                  添加要点
                </button>
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={addItem}
          className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#D4D4D8] bg-white py-3 text-xs font-medium text-[#71717A] transition-colors hover:border-[#A1A1AA] hover:text-[#09090B] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#A1A1AA] dark:hover:text-[#FAFAFA]"
        >
          <Plus className="h-3.5 w-3.5" />
          添加一页
        </button>
      </div>

      {/* Restrained bottom bar */}
      <div className="pointer-events-none fixed bottom-5 left-0 right-0 z-30 flex justify-center px-4">
        <div className="shadow-subtle pointer-events-auto flex items-center gap-4 rounded-xl border border-[#E4E4E7] bg-white py-2 pl-4 pr-2 dark:border-[#27272A] dark:bg-[#18181B]">
          <div className="flex items-center gap-2 text-xs font-medium text-[#71717A] dark:text-[#A1A1AA]">
            <span
              className="h-2.5 w-2.5 rounded-sm border border-black/10"
              style={{ backgroundColor: `#${activeTheme.primary}` }}
            />
            <span className="text-[#09090B] dark:text-[#FAFAFA]">
              {activeTheme.name}
            </span>
            <span>·</span>
            <span>{outline.items.length} 页</span>
          </div>

          <button
            type="button"
            disabled={isGeneratingDeck}
            onClick={onGenerateDeck}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#18181B] px-4 text-xs font-medium text-white transition-colors hover:bg-[#27272A] disabled:opacity-50 dark:bg-[#FAFAFA] dark:text-[#09090B] dark:hover:bg-[#E4E4E7]"
          >
            {isGeneratingDeck ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>生成中</span>
              </>
            ) : (
              <>
                <span>生成幻灯片</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

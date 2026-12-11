import { ArrowRight, Layers, Loader2, Sparkles } from "lucide-react";
import {
  SAMPLE_TOPICS,
  STYLE_PRESETS,
  THEME_LIST,
} from "../constants/themes";
import type { DeckThemeId } from "../types/slide";
import { ThemeThumbnail } from "./ThemeThumbnail";

interface TopicStepProps {
  topic: string;
  style: string;
  slideCount: number;
  themeId: DeckThemeId;
  isGenerating: boolean;
  onTopicChange: (value: string) => void;
  onAudienceChange: (value: string) => void;
  onStyleChange: (value: string) => void;
  onSlideCountChange: (value: number) => void;
  onThemeChange: (value: DeckThemeId) => void;
  onGenerateOutline: () => void;
}

export function TopicStep({
  topic,
  style,
  slideCount,
  themeId,
  isGenerating,
  onTopicChange,
  onAudienceChange,
  onStyleChange,
  onSlideCountChange,
  onThemeChange,
  onGenerateOutline,
}: TopicStepProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim() || isGenerating) return;
    onGenerateOutline();
  };

  return (
    <div className="flex flex-1 flex-col bg-[#FAFAFA] dark:bg-[#09090B]">
      <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center px-5 py-10 sm:px-8">
        {/* Plain, authoritative heading */}
        <h1 className="mb-7 text-center text-[32px] font-semibold tracking-tight text-[#09090B] dark:text-[#FAFAFA] sm:text-[36px] sm:leading-tight">
          将想法快速转化为演示文稿
        </h1>

        {/* Pure white central composer (max-w-2xl, 1px #E4E4E7 border, subtle shadow) */}
        <form onSubmit={handleSubmit} className="mx-auto w-full max-w-2xl">
          <div className="shadow-subtle rounded-xl border border-[#E4E4E7] bg-white p-3 transition-colors focus-within:border-[#D4D4D8] dark:border-[#27272A] dark:bg-[#18181B] dark:focus-within:border-[#3F3F46]">
            <textarea
              id="ppt-topic"
              rows={3}
              value={topic}
              onChange={(e) => onTopicChange(e.target.value)}
              onKeyDown={(e) => {
                if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                  e.preventDefault();
                  if (topic.trim() && !isGenerating) onGenerateOutline();
                }
              }}
              placeholder="输入演示主题、核心观点或背景资料..."
              className="w-full resize-none rounded-lg bg-transparent px-2 py-1.5 text-[15px] leading-relaxed text-[#09090B] placeholder:text-[#71717A] outline-none dark:text-[#FAFAFA] dark:placeholder:text-[#71717A]"
            />

            {/* Bottom bar: minimal gray option pills + flat solid CTA */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#E4E4E7] pt-3 dark:border-[#27272A]">
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center rounded-lg bg-[#F4F4F5] p-0.5 dark:bg-[#09090B]">
                  <Layers className="ml-2 mr-1 h-3.5 w-3.5 text-[#71717A]" />
                  {[4, 6, 8].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => onSlideCountChange(n)}
                      className={`rounded-lg px-2 py-1 text-xs font-medium transition-colors ${
                        slideCount === n
                          ? "bg-white text-[#09090B] shadow-subtle dark:bg-[#27272A] dark:text-[#FAFAFA]"
                          : "text-[#71717A] hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:text-[#FAFAFA]"
                      }`}
                    >
                      {n} 页
                    </button>
                  ))}
                </div>

                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#F4F4F5] px-2.5 py-1.5 text-xs font-medium text-[#09090B] transition-colors hover:bg-[#E4E4E7]/70 dark:bg-[#09090B] dark:text-[#FAFAFA] dark:hover:bg-[#27272A]">
                  <Sparkles className="h-3.5 w-3.5 text-[#71717A]" />
                  <select
                    aria-label="表达风格"
                    value={
                      STYLE_PRESETS.includes(style) ? style : STYLE_PRESETS[0]
                    }
                    onChange={(e) => onStyleChange(e.target.value)}
                    className="max-w-[140px] cursor-pointer truncate bg-transparent outline-none dark:[&>option]:bg-[#18181B]"
                  >
                    {STYLE_PRESETS.map((preset) => (
                      <option key={preset} value={preset}>
                        {preset}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <button
                type="submit"
                disabled={!topic.trim() || isGenerating}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#18181B] px-4 text-xs font-medium text-white transition-colors hover:bg-[#27272A] disabled:cursor-not-allowed disabled:opacity-40 dark:bg-[#FAFAFA] dark:text-[#09090B] dark:hover:bg-[#E4E4E7]"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>生成中</span>
                  </>
                ) : (
                  <>
                    <span>生成大纲</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </>
                )}
              </button>
            </div>
          </div>
        </form>

        {/* 3 minimal white fine-border inspiration tags (12px #52525B) */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          {SAMPLE_TOPICS.map((sample) => (
            <button
              key={sample.title}
              type="button"
              onClick={() => {
                onTopicChange(sample.topic);
                onAudienceChange(sample.audience);
                onStyleChange(sample.style);
                onThemeChange(sample.recommendedTheme);
              }}
              className="rounded-lg border border-[#E4E4E7] bg-white px-3 py-1.5 text-[12px] font-normal text-[#52525B] transition-colors hover:border-[#D4D4D8] hover:bg-[#F4F4F5] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#A1A1AA] dark:hover:border-[#3F3F46] dark:hover:bg-[#27272A]"
            >
              {sample.title}
            </button>
          ))}
        </div>

        {/* 6 theme miniature cards */}
        <div className="mt-10">
          <div className="mb-3 text-xs font-medium text-[#71717A] dark:text-[#A1A1AA]">
            选择幻灯片主题
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {THEME_LIST.map((theme) => (
              <ThemeThumbnail
                key={theme.id}
                theme={theme}
                selected={theme.id === themeId}
                onSelect={() => onThemeChange(theme.id)}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

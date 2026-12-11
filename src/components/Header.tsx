import {
  Download,
  Loader2,
  Moon,
  Play,
  Plus,
  Presentation,
  Sun,
} from "lucide-react";
import type { HostConnectionState } from "../services/annaRuntime";
import type { WorkflowStep } from "../types/slide";

interface HeaderProps {
  step: WorkflowStep;
  hasOutline: boolean;
  hasDeck: boolean;
  isMockMode: boolean;
  hostState: HostConnectionState;
  isExporting: boolean;
  uiTheme: "dark" | "light";
  onToggleUiTheme: () => void;
  onStepChange: (step: WorkflowStep) => void;
  onExportPptx: () => void;
  onResetWorkspace: () => void;
  onStartPresent: () => void;
}

export function Header({
  step,
  hasOutline,
  hasDeck,
  isMockMode,
  hostState,
  isExporting,
  uiTheme,
  onToggleUiTheme,
  onStepChange,
  onExportPptx,
  onResetWorkspace,
  onStartPresent,
}: HeaderProps) {
  const isLanding = step === "topic";

  return (
    <header className="z-20 flex h-[52px] shrink-0 items-center justify-between border-b border-[#E4E4E7] bg-white px-4 dark:border-[#27272A] dark:bg-[#18181B]">
      {/* Left: Brand */}
      <button
        type="button"
        onClick={() => onStepChange("topic")}
        className="flex items-center gap-2 text-left transition-opacity hover:opacity-80"
      >
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#18181B] text-white dark:bg-[#FAFAFA] dark:text-[#09090B]">
          <Presentation className="h-3.5 w-3.5" />
        </div>
        <span className="text-[14px] font-semibold tracking-tight text-[#09090B] dark:text-[#FAFAFA]">
          SlideCraft
        </span>
        <span
          title={
            isMockMode
              ? "Mock 模式（零额度调试）"
              : hostState === "connected"
                ? "已连接 Anna 宿主 AI"
                : "未检测到 Anna 宿主"
          }
          className={`h-1.5 w-1.5 rounded-full ${
            isMockMode
              ? "bg-[#71717A]"
              : hostState === "connected"
                ? "bg-emerald-500"
                : "bg-[#D4D4D8] dark:bg-[#3F3F46]"
          }`}
        />
      </button>

      {/* Center: Clean segmented view toggle outside landing */}
      {!isLanding && (hasOutline || hasDeck) && (
        <nav
          aria-label="视图切换"
          className="flex items-center gap-1 rounded-lg bg-[#F4F4F5] p-1 dark:bg-[#09090B]"
        >
          <button
            type="button"
            disabled={!hasOutline}
            onClick={() => hasOutline && onStepChange("outline")}
            className={`rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
              step === "outline"
                ? "bg-white text-[#09090B] shadow-subtle dark:bg-[#18181B] dark:text-[#FAFAFA]"
                : "text-[#71717A] hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:text-[#FAFAFA]"
            }`}
          >
            大纲
          </button>
          <button
            type="button"
            disabled={!hasDeck}
            onClick={() => hasDeck && onStepChange("studio")}
            className={`rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
              step === "studio"
                ? "bg-white text-[#09090B] shadow-subtle dark:bg-[#18181B] dark:text-[#FAFAFA]"
                : hasDeck
                  ? "text-[#71717A] hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:text-[#FAFAFA]"
                  : "cursor-not-allowed text-[#D4D4D8] dark:text-[#3F3F46]"
            }`}
          >
            幻灯片
          </button>
        </nav>
      )}

      {/* Right: Contextual controls (Export hidden on landing) */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onToggleUiTheme}
          title={uiTheme === "dark" ? "切换浅色模式" : "切换深色模式"}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-[#71717A] transition-colors hover:bg-[#F4F4F5] hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:bg-[#27272A] dark:hover:text-[#FAFAFA]"
        >
          {uiTheme === "dark" ? (
            <Sun className="h-4 w-4" />
          ) : (
            <Moon className="h-4 w-4" />
          )}
        </button>

        {!isLanding && (hasOutline || hasDeck) && (
          <button
            type="button"
            onClick={onResetWorkspace}
            title="新建演示文稿"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E4E4E7] bg-white text-[#71717A] transition-colors hover:border-[#D4D4D8] hover:bg-[#F4F4F5] hover:text-[#09090B] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#A1A1AA] dark:hover:bg-[#27272A] dark:hover:text-[#FAFAFA]"
          >
            <Plus className="h-4 w-4" />
          </button>
        )}

        {step === "studio" && hasDeck && (
          <button
            type="button"
            onClick={onStartPresent}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-white px-3 text-xs font-medium text-[#09090B] transition-colors hover:border-[#D4D4D8] hover:bg-[#F4F4F5] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#FAFAFA] dark:hover:bg-[#27272A]"
          >
            <Play className="h-3 w-3 fill-current" />
            <span>放映</span>
          </button>
        )}

        {!isLanding && hasDeck && (
          <button
            type="button"
            disabled={isExporting}
            onClick={onExportPptx}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#18181B] px-3.5 text-xs font-medium text-white transition-colors hover:bg-[#27272A] disabled:opacity-50 dark:bg-[#FAFAFA] dark:text-[#09090B] dark:hover:bg-[#E4E4E7]"
          >
            {isExporting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Download className="h-3.5 w-3.5" />
            )}
            <span>{isExporting ? "导出中" : "导出 PPT"}</span>
          </button>
        )}
      </div>
    </header>
  );
}

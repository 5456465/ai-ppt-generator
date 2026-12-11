import type {
  DeckThemeId,
  PresentationOutline,
  SlideDeck,
  WorkflowStep,
} from "../types/slide";
import { getCachedAnnaRuntime } from "./annaRuntime";

const STORAGE_KEY = "ai_ppt_workspace_draft_v1";
const LOCAL_STORAGE_KEY = "anna_ai_ppt_generator_draft_v1";

export interface PersistedDraft {
  step: WorkflowStep;
  topic: string;
  audience: string;
  style: string;
  slideCount: number;
  themeId: DeckThemeId;
  outline: PresentationOutline | null;
  deck: SlideDeck | null;
  updatedAt: string;
}

/**
 * Load persisted draft from Anna Host `storage.get` (or `runtimeState`),
 * with automatic `localStorage` fallback for standalone local development.
 */
export async function loadDraft(): Promise<PersistedDraft | null> {
  const anna = getCachedAnnaRuntime();
  if (anna) {
    try {
      const fromRuntime = anna.runtimeState?.[STORAGE_KEY];
      if (fromRuntime && typeof fromRuntime === "object") {
        return fromRuntime as PersistedDraft;
      }
      const res = await anna.storage.get({ key: STORAGE_KEY });
      if (res?.value && typeof res.value === "object") {
        return res.value as PersistedDraft;
      }
    } catch {
      // Ignore storage read errors on fresh sessions
    }
  }

  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as PersistedDraft;
  } catch {
    return null;
  }
}

/**
 * Save draft to Anna Host `storage.set` (<= 256 KB runtime_state),
 * plus `localStorage` fallback when running standalone.
 */
export async function saveDraft(draft: PersistedDraft): Promise<void> {
  const anna = getCachedAnnaRuntime();
  if (anna) {
    try {
      await anna.storage.set({ key: STORAGE_KEY, value: draft });
      return;
    } catch {
      // Fall back silently if quota/limit reached
    }
  }

  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(draft));
  } catch {
    // Ignore browser quota errors
  }
}

export async function clearDraft(): Promise<void> {
  const anna = getCachedAnnaRuntime();
  if (anna) {
    try {
      await anna.storage.delete({ key: STORAGE_KEY });
    } catch {
      // Ignore delete error
    }
  }
  try {
    window.localStorage.removeItem(LOCAL_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

import type { AnnaAppRuntimeInstance, AnnaSdkModule } from "../types/anna";

const ANNA_SDK_URL = "/static/anna-apps/_sdk/latest/index.js";

export type HostConnectionState =
  | "connecting"
  | "connected"
  | "standalone"
  | "error";

export interface RuntimeConnectionInfo {
  state: HostConnectionState;
  runtime: AnnaAppRuntimeInstance | null;
  errorMessage?: string;
}

let cachedRuntime: AnnaAppRuntimeInstance | null = null;
let connectPromise: Promise<RuntimeConnectionInfo> | null = null;

/**
 * Detect whether the SPA is loaded inside an Anna App host iframe.
 * Anna Dashboard and `anna-app dev` always mount the iframe with `?wid=<uuid>&t=<jwt>`.
 */
export function hasAnnaIframeContext(): boolean {
  if (typeof window === "undefined") return false;
  if (window.anna) return true;
  const params = new URLSearchParams(window.location.search);
  const hasBootstrapParams = Boolean(params.get("wid") && params.get("t"));
  const isFramed = window.self !== window.top;
  return hasBootstrapParams || isFramed;
}

function applyStandaloneThemeFallback(): void {
  if (typeof window === "undefined") return;
  const stored = window.localStorage.getItem("slidecraft_ui_theme");
  document.documentElement.dataset.theme = stored === "dark" ? "dark" : "light";
}

/**
 * Connect once to the Anna Host SDK served by the platform at `/static/anna-apps/_sdk/latest/index.js`.
 * In standalone local browser mode (e.g. `npm run dev` outside `anna-app dev`), returns `standalone`
 * cleanly without throwing so Mock-mode UI development works seamlessly.
 */
export async function connectAnnaRuntime(): Promise<RuntimeConnectionInfo> {
  if (cachedRuntime) {
    return { state: "connected", runtime: cachedRuntime };
  }
  if (connectPromise) {
    return connectPromise;
  }

  connectPromise = (async (): Promise<RuntimeConnectionInfo> => {
    if (!hasAnnaIframeContext()) {
      applyStandaloneThemeFallback();
      return {
        state: "standalone",
        runtime: null,
      };
    }

    try {
      let runtime: AnnaAppRuntimeInstance;
      if (window.anna) {
        runtime = window.anna;
      } else {
        // Dynamic runtime ESM import from Anna host (CSP allows 'self' + <sdk-origin>)
        const sdk = (await import(
          /* @vite-ignore */ ANNA_SDK_URL
        )) as AnnaSdkModule;
        runtime = await sdk.AnnaAppRuntime.connect();
        window.anna = runtime;
      }

      cachedRuntime = runtime;

      // Sync theme with Anna host (SDK >= 0.24.0)
      if (runtime.theme) {
        document.documentElement.dataset.theme = runtime.theme;
      }
      runtime.onThemeChange?.(({ theme }) => {
        document.documentElement.dataset.theme = theme;
      });

      return { state: "connected", runtime };
    } catch (err) {
      applyStandaloneThemeFallback();
      const message =
        err instanceof Error ? err.message : "无法连接到 Anna 宿主运行时";
      return {
        state: "error",
        runtime: null,
        errorMessage: message,
      };
    }
  })();

  return connectPromise;
}

export function getCachedAnnaRuntime(): AnnaAppRuntimeInstance | null {
  return cachedRuntime;
}

export async function updateAnnaWindowTitle(title: string): Promise<void> {
  if (!cachedRuntime?.window?.set_title) return;
  try {
    await cachedRuntime.window.set_title({ title });
  } catch {
    // Non-fatal UI enhancement
  }
}

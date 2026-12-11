/**
 * TypeScript contract for Anna App UI SDK (`/static/anna-apps/_sdk/latest/index.js`)
 * Aligned with Anna Developer Hub schema 4 & Host API llm.* / storage.* / window.*
 */

export type AnnaMessageContentBlock =
  | { type: "text"; text: string }
  | { type: "image"; data: string; mimeType?: string }
  | { type: "image"; url: string };

export interface AnnaLlmMessage {
  role: "system" | "user" | "assistant";
  content: string | AnnaMessageContentBlock | AnnaMessageContentBlock[];
}

export interface AnnaLlmThinkingConfig {
  enabled?: boolean;
  effort?: "minimal" | "low" | "medium" | "high" | "xhigh" | "max";
  budgetTokens?: number;
  includeReasoning?: boolean;
}

export interface AnnaLlmModelPreferences {
  hints?: Record<string, unknown> | Array<{ name?: string }>;
  costPriority?: number;
  speedPriority?: number;
  intelligencePriority?: number;
}

export interface AnnaLlmRequest {
  messages: AnnaLlmMessage[];
  systemPrompt?: string;
  maxTokens?: number;
  temperature?: number;
  stopSequences?: string[];
  modelPreferences?: AnnaLlmModelPreferences;
  metadata?: Record<string, unknown>;
  thinking?: boolean | AnnaLlmThinkingConfig;
}

export interface AnnaLlmUsage {
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  reasoningTokens?: number;
}

export interface AnnaLlmResponseMeta {
  provider?: string | null;
  latencyMs?: number;
  quotaConsumed?: number;
  appSessionUuid?: string;
  textOmitted?: boolean;
  textLength?: number;
  maxTokens?: {
    requested: number | null;
    effective: number;
    limitedBy: "request" | "model" | "transport" | "default";
  };
}

export interface AnnaLlmCompleteResponse {
  role: "assistant";
  content: { type: "text"; text: string };
  model: string;
  stopReason: "endTurn" | "maxTokens" | "contentFilter" | "toolUse";
  usage: AnnaLlmUsage;
  _meta?: AnnaLlmResponseMeta;
}

export type AnnaLlmStreamFrame =
  | { event: "model_token"; text: string }
  | { event: "reasoning_token"; text: string }
  | { event: "error"; code?: string | number; message?: string }
  | {
      event: "complete";
      role: "assistant";
      content?: { type: "text"; text: string };
      model?: string;
      stopReason?: "endTurn" | "maxTokens" | "contentFilter" | "toolUse";
      usage?: AnnaLlmUsage;
      _meta?: AnnaLlmResponseMeta;
    };

export interface AnnaHostRpcError extends Error {
  code?: string | number;
  name: string;
  data?: {
    errorCode?: string;
    requiredCu?: number;
    remainingCu?: number;
    requestedMaxTokens?: number;
    [key: string]: unknown;
  };
}

export interface AnnaAppRuntimeInstance {
  windowUuid: string;
  appId: string;
  versionId: string;
  app?: { id: number; slug?: string; name?: string } | null;
  viewMeta?: {
    name: string;
    title: string;
    default_size?: { w: number; h: number };
  };
  capabilities?: { host_api_version: string };
  entryPayload?: Record<string, unknown> | null;
  runtimeState?: Record<string, unknown>;
  theme?: "light" | "dark";
  themeMode?: "light" | "dark" | "system";
  locale?: string;

  llm: {
    complete: (
      args: AnnaLlmRequest,
      opts?: { timeoutMs?: number }
    ) => Promise<AnnaLlmCompleteResponse>;
    stream?: (
      args: AnnaLlmRequest,
      opts?: { timeoutMs?: number }
    ) => AsyncIterable<AnnaLlmStreamFrame>;
  };

  storage: {
    get: (args: { key: string }) => Promise<{ value?: unknown }>;
    set: (args: { key: string; value: unknown }) => Promise<{ ok?: boolean }>;
    delete: (args: { key: string }) => Promise<{ ok?: boolean }>;
    list?: (args?: {
      prefix?: string;
      limit?: number;
    }) => Promise<{ items: Array<{ key: string }>; next_cursor?: string }>;
  };

  window: {
    set_title: (args: { title: string }) => Promise<unknown>;
    resize?: (args: { w: number; h: number }) => Promise<unknown>;
    focus?: () => Promise<unknown>;
    close?: (args?: { reason?: string }) => Promise<unknown>;
    report_error?: (args: { message: string; stack?: string }) => Promise<unknown>;
  };

  on: (
    event:
      | "entry_payload"
      | "runtime_state_synced"
      | "geometry_changed"
      | "title_changed"
      | "close",
    handler: (payload: Record<string, unknown>) => void
  ) => () => void;

  onThemeChange?: (
    handler: (payload: { theme: "light" | "dark" }) => void
  ) => () => void;

  onLocaleChange?: (
    handler: (payload: { lang: string }) => void
  ) => () => void;
}

export interface AnnaSdkModule {
  AnnaAppRuntime: {
    connect: () => Promise<AnnaAppRuntimeInstance>;
  };
}

declare global {
  interface Window {
    anna?: AnnaAppRuntimeInstance;
  }
}

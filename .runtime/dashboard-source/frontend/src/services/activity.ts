import { request } from "./api";

export type InteractionAction =
  | "page_view" | "device_selected" | "theme_changed" | "api_docs_opened" | "csv_export"
  | "history_range" | "chart_view" | "channel_toggle" | "refresh_view" | "history_opened"
  | "can_view" | "bms_history_opened" | "search_applied" | "list_page" | "guide_chapter";

interface InteractionContext {
  page?: string;
  theme?: "light" | "dark";
  device_id?: string;
  job_id?: string;
  can_id?: number;
  channel?: number;
  view?: "live" | "history" | "current" | "all";
  points?: number;
  range_ms?: number;
  chapter?: string;
}

export async function recordInteraction(action: InteractionAction, context: InteractionContext = {}) {
  const page = (context.page ?? window.location.pathname).replace(/\/+$/, "") || "/";
  // Exclude free-form URLs, query strings and fragments from the activity database.
  if (!/^\/(?:controls|can|bms|ota|ota-bms|account|activity|guide|system-architecture|analytics\/analog-[1-6])?$/.test(page)) return;
  try {
    await request("/api/v1/activity/interactions", {
      method: "POST", body: JSON.stringify({ ...context, action, page }),
    });
  } catch {
    // A failed interaction report must never retry a control or interfere with navigation.
    console.warn("Dashboard interaction could not be recorded.");
  }
}

export interface ActivityEvent {
  id: string;
  created_at: string;
  actor: string;
  action: string;
  label: string;
  category: string;
  status: string;
  details: Record<string, string | number | boolean>;
}

export interface ActivityFeed {
  events: ActivityEvent[];
  next_cursor: string | null;
}

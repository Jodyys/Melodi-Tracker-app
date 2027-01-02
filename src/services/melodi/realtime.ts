import { getSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { LOCAL_DB_KEY, REALTIME_CHANNEL_NAME } from "./localStore";
import type { RealtimePayloadInfo } from "./types";

// ============================================================================
// REALTIME SYNCHRONIZATION SUBSCRIPTION
// Subscribes to Supabase Realtime `postgres_changes` (or BroadcastChannel fallback)
// ============================================================================

export function subscribeToCoupleWorkspaceRealtime(
  coupleId: string,
  onEvent: (info: RealtimePayloadInfo) => void,
  onStatusChange?: (status: "SUBSCRIBED" | "CONNECTING" | "CLOSED" | "ERROR") => void
): () => void {
  const supabase = getSupabaseBrowserClient();

  if (supabase && isSupabaseConfigured()) {
    onStatusChange?.("CONNECTING");

    const channel = supabase
      .channel(`melodi-workspace-${coupleId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "transactions",
          filter: `couple_id=eq.${coupleId}`,
        },
        (payload) => {
          onEvent({
            table: "transactions",
            eventType: payload.eventType as "INSERT" | "UPDATE" | "DELETE",
            coupleId,
            timestamp: new Date().toISOString(),
          });
        }
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "budgets",
          filter: `couple_id=eq.${coupleId}`,
        },
        (payload) => {
          onEvent({
            table: "budgets",
            eventType: payload.eventType as "INSERT" | "UPDATE" | "DELETE",
            coupleId,
            timestamp: new Date().toISOString(),
          });
        }
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "savings_goals",
          filter: `couple_id=eq.${coupleId}`,
        },
        (payload) => {
          onEvent({
            table: "savings_goals",
            eventType: payload.eventType as "INSERT" | "UPDATE" | "DELETE",
            coupleId,
            timestamp: new Date().toISOString(),
          });
        }
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "dream_planner_settings",
          filter: `couple_id=eq.${coupleId}`,
        },
        (payload) => {
          onEvent({
            table: "dream_planner_settings",
            eventType: payload.eventType as "INSERT" | "UPDATE" | "DELETE",
            coupleId,
            timestamp: new Date().toISOString(),
          });
        }
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "recurring_bills",
          filter: `couple_id=eq.${coupleId}`,
        },
        (payload) => {
          onEvent({
            table: "recurring_bills",
            eventType: payload.eventType as "INSERT" | "UPDATE" | "DELETE",
            coupleId,
            timestamp: new Date().toISOString(),
          });
        }
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "couple_members",
          filter: `couple_id=eq.${coupleId}`,
        },
        (payload) => {
          onEvent({
            table: "couple_members",
            eventType: payload.eventType as "INSERT" | "UPDATE" | "DELETE",
            coupleId,
            timestamp: new Date().toISOString(),
          });
        }
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "invitations",
          filter: `couple_id=eq.${coupleId}`,
        },
        (payload) => {
          onEvent({
            table: "invitations",
            eventType: payload.eventType as "INSERT" | "UPDATE" | "DELETE",
            coupleId,
            timestamp: new Date().toISOString(),
          });
        }
      )
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          onStatusChange?.("SUBSCRIBED");
        } else if (status === "CLOSED") {
          onStatusChange?.("CLOSED");
        } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          onStatusChange?.("ERROR");
        }
      });

    return () => {
      void supabase.removeChannel(channel);
    };
  }

  // Multi-tab BroadcastChannel + storage event listener for instant cross-tab Realtime
  if (typeof window === "undefined") return () => {};

  onStatusChange?.("SUBSCRIBED");

  let bc: BroadcastChannel | null = null;
  if ("BroadcastChannel" in window) {
    bc = new BroadcastChannel(REALTIME_CHANNEL_NAME);
    bc.onmessage = (event: MessageEvent<RealtimePayloadInfo>) => {
      if (event.data && event.data.coupleId === coupleId) {
        onEvent(event.data);
      }
    };
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key === LOCAL_DB_KEY) {
      onEvent({
        table: "transactions",
        eventType: "UPDATE",
        coupleId,
        timestamp: new Date().toISOString(),
      });
    }
  };

  const handleLocalCustom = (event: Event) => {
    const customEvent = event as CustomEvent<RealtimePayloadInfo>;
    if (customEvent.detail && customEvent.detail.coupleId === coupleId) {
      onEvent(customEvent.detail);
    }
  };

  // Periodic 8s server-sync check (skipped when tab is hidden) so mobile stays fast and in sync
  let lastSnapshot = "";
  const checkServerSync = async () => {
    if (typeof document !== "undefined" && document.hidden) return;
    try {
      const res = await fetch("/api/local-db", { cache: "no-store" });
      if (!res.ok) return;
      const text = await res.text();
      if (text !== lastSnapshot) {
        onEvent({
          table: "transactions",
          eventType: "UPDATE",
          coupleId,
          timestamp: new Date().toISOString(),
        });
      }
      lastSnapshot = text;
    } catch {
      // Ignore offline errors
    }
  };
  const pollInterval = window.setInterval(checkServerSync, 8000);
  const handleVisibilityChange = () => {
    if (!document.hidden) void checkServerSync();
  };

  window.addEventListener("storage", handleStorage);
  window.addEventListener("melodi-realtime-local", handleLocalCustom);
  window.addEventListener("d2money-realtime-local", handleLocalCustom);
  document.addEventListener("visibilitychange", handleVisibilityChange);

  return () => {
    if (bc) bc.close();
    window.clearInterval(pollInterval);
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener("melodi-realtime-local", handleLocalCustom);
    window.removeEventListener("d2money-realtime-local", handleLocalCustom);
    document.removeEventListener("visibilitychange", handleVisibilityChange);
    onStatusChange?.("CLOSED");
  };
}

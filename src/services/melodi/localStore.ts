import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { DEFAULT_CATEGORIES } from "@/utils/categories";
import type { Budget, Category, CoupleMember, DreamPlannerSettings, Invitation, Profile, SavingsGoal, Transaction } from "@/types/database";
import type { LocalDatabaseState, RealtimePayloadInfo } from "./types";

export const LOCAL_DB_KEY = "melodi_pg_store_v1";
const LOCAL_SESSION_TAB_KEY = "melodi_auth_session_tab_v1";
const LOCAL_SESSION_PERSIST_KEY = "melodi_auth_session_persist_v1";
export const REALTIME_CHANNEL_NAME = "melodi_supabase_realtime_v1";

export function emptyDreamPlannerSettings(coupleId = ""): DreamPlannerSettings {
  return {
    couple_id: coupleId,
    custom_presets: [],
    preset_overrides: {},
    hidden_preset_ids: [],
    updated_at: new Date(0).toISOString(),
  };
}

export function createUUID(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function getInitialLocalDb(): LocalDatabaseState {
  return {
    users: [],
    profiles: [],
    couples: [],
    couple_members: [],
    categories: [...DEFAULT_CATEGORIES],
    transactions: [],
    budgets: [],
    savings_goals: [],
    dream_planner_settings: [],
    invitations: [],
  };
}

export function readLocalDb(): LocalDatabaseState {
  if (typeof window === "undefined") return getInitialLocalDb();
  try {
    const raw =
      window.localStorage.getItem(LOCAL_DB_KEY) ||
      window.localStorage.getItem("d2money_pg_store_v1");
    if (!raw) {
      const initial = getInitialLocalDb();
      window.localStorage.setItem(LOCAL_DB_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as Partial<LocalDatabaseState>;
    return {
      deletedTransactionIds: parsed.deletedTransactionIds,
      deletedCategoryIds: parsed.deletedCategoryIds,
      users: parsed.users ?? [],
      profiles: parsed.profiles ?? [],
      couples: parsed.couples ?? [],
      couple_members: parsed.couple_members ?? [],
      categories:
        parsed.categories ?? [...DEFAULT_CATEGORIES],
      transactions: parsed.transactions ?? [],
      budgets: parsed.budgets ?? [],
      savings_goals: parsed.savings_goals ?? [],
      dream_planner_settings: parsed.dream_planner_settings ?? [],
      invitations: parsed.invitations ?? [],
    };
  } catch {
    return getInitialLocalDb();
  }
}

function mergeLocalDbs(
  base: LocalDatabaseState,
  incoming: Partial<LocalDatabaseState>
): LocalDatabaseState {
  const mergeById = <T extends { id: string; updated_at?: string }>(
    a: T[] = [],
    b: T[] = []
  ): T[] => {
    const map = new Map<string, T>();
    for (const item of a) map.set(item.id, item);
    for (const item of b) {
      const prev = map.get(item.id);
      if (!prev) {
        map.set(item.id, item);
      } else {
        const prevTime = prev.updated_at ? new Date(prev.updated_at).getTime() : 0;
        const nextTime = item.updated_at ? new Date(item.updated_at).getTime() : 0;
        if (nextTime >= prevTime) {
          map.set(item.id, item);
        }
      }
    }
    return Array.from(map.values());
  };

  const mergeMembers = (
    a: CoupleMember[] = [],
    b: CoupleMember[] = []
  ): CoupleMember[] => {
    const map = new Map<string, CoupleMember>();
    for (const item of a) {
      if (item && item.couple_id && item.user_id) {
        map.set(`${item.couple_id}:${item.user_id}`, item);
      }
    }
    for (const item of b) {
      if (item && item.couple_id && item.user_id) {
        map.set(`${item.couple_id}:${item.user_id}`, item);
      }
    }
    return Array.from(map.values());
  };

  const mergeDreamSettings = (
    a: DreamPlannerSettings[] = [],
    b: DreamPlannerSettings[] = []
  ): DreamPlannerSettings[] => {
    const map = new Map<string, DreamPlannerSettings>();
    for (const item of [...a, ...b]) {
      if (!item?.couple_id) continue;
      const previous = map.get(item.couple_id);
      if (!previous || item.updated_at >= previous.updated_at) {
        map.set(item.couple_id, item);
      }
    }
    return Array.from(map.values());
  };

  const deletedTransactions = new Set([...(base.deletedTransactionIds ?? []), ...(incoming.deletedTransactionIds ?? [])]);
  const deletedCategories = new Set([...(base.deletedCategoryIds ?? []), ...(incoming.deletedCategoryIds ?? [])]);
  return {
    deletedTransactionIds: Array.from(deletedTransactions),
    deletedCategoryIds: Array.from(deletedCategories),
    users: mergeById(base.users, incoming.users ?? []),
    profiles: mergeById(base.profiles, incoming.profiles ?? []),
    couples: mergeById(base.couples, incoming.couples ?? []),
    couple_members: mergeMembers(base.couple_members, incoming.couple_members ?? []),
    categories: mergeById(base.categories, incoming.categories).filter(c => !deletedCategories.has(c.id)),
    transactions: mergeById(base.transactions, incoming.transactions).filter(t => !deletedTransactions.has(t.id)),
    budgets: mergeById(base.budgets, incoming.budgets ?? []),
    savings_goals: mergeById(base.savings_goals, incoming.savings_goals ?? []),
    dream_planner_settings: mergeDreamSettings(
      base.dream_planner_settings,
      incoming.dream_planner_settings ?? []
    ),
    invitations: mergeById(base.invitations, incoming.invitations ?? []),
  };
}

export async function syncFromServerLocalDb(): Promise<LocalDatabaseState> {
  const local = readLocalDb();
  if (typeof window === "undefined") return local;
  try {
    const res = await fetch("/api/local-db", { cache: "no-store" });
    if (!res.ok) return local;
    const json = await res.json();
    if (json && json.exists && json.db) {
      const merged = mergeLocalDbs(readLocalDb(), json.db);
      window.localStorage.setItem(LOCAL_DB_KEY, JSON.stringify(merged));
      const server: Partial<LocalDatabaseState> = json.db;
      const pendingDeletes =
        merged.deletedTransactionIds?.some(id => !server.deletedTransactionIds?.includes(id)) ||
        merged.deletedCategoryIds?.some(id => !server.deletedCategoryIds?.includes(id));
      if (pendingDeletes) {
        await fetch("/api/local-db", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ db: merged }),
        });
      }
      return merged;
    } else if (
      local.couples.length > 0 ||
      local.invitations.length > 0 ||
      local.users.length > 0
    ) {
      // Seed server file from existing browser localStorage
      await fetch("/api/local-db", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ db: local }),
      });
    }
  } catch {
    // Ignore network errors in offline mode
  }
  return local;
}

export function writeLocalDb(
  db: LocalDatabaseState,
  realtimeEvent?: RealtimePayloadInfo,
  skipServerSync?: boolean
): void {
  if (typeof window === "undefined") return;
  const raw = JSON.stringify(db);
  window.localStorage.setItem(LOCAL_DB_KEY, raw);

  if (!skipServerSync) {
    // Also persist to shared local server file so Incognito / other browsers share invites & workspaces!
    fetch("/api/local-db", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ db }),
    }).catch(() => {});
  }

  if (realtimeEvent) {
    try {
      if ("BroadcastChannel" in window) {
        const bc = new BroadcastChannel(REALTIME_CHANNEL_NAME);
        bc.postMessage(realtimeEvent);
        bc.close();
      }
      window.dispatchEvent(
        new CustomEvent<RealtimePayloadInfo>("melodi-realtime-local", {
          detail: realtimeEvent,
        })
      );
    } catch {
      // Ignore BroadcastChannel errors in restricted environments
    }
  }
}

export function getLocalSessionUserId(): string | null {
  if (typeof window === "undefined") return null;
  const tabUser =
    window.sessionStorage.getItem(LOCAL_SESSION_TAB_KEY) ||
    window.sessionStorage.getItem("d2money_auth_session_tab_v1");
  if (tabUser) return tabUser;
  const persistedUser =
    window.localStorage.getItem(LOCAL_SESSION_PERSIST_KEY) ||
    window.localStorage.getItem("d2money_auth_session_persist_v1");
  if (persistedUser) {
    window.sessionStorage.setItem(LOCAL_SESSION_TAB_KEY, persistedUser);
    return persistedUser;
  }
  // Cookie fallback for cross-domain / mobile Safari / Cloudflare tunnel
  try {
    const match = document.cookie.match(
      /(^| )(?:melodi_local_user_id|d2money_local_user_id)=([^;]+)/
    );
    if (match) {
      const cookieUser = decodeURIComponent(match[2]);
      window.sessionStorage.setItem(LOCAL_SESSION_TAB_KEY, cookieUser);
      window.localStorage.setItem(LOCAL_SESSION_PERSIST_KEY, cookieUser);
      return cookieUser;
    }
  } catch {}
  return null;
}

export function setLocalSessionUserId(userId: string | null): void {
  if (typeof window === "undefined") return;
  if (userId) {
    window.sessionStorage.setItem(LOCAL_SESSION_TAB_KEY, userId);
    window.localStorage.setItem(LOCAL_SESSION_PERSIST_KEY, userId);
    try {
      document.cookie = `melodi_local_user_id=${encodeURIComponent(
        userId
      )}; path=/; max-age=31536000; SameSite=Lax`;
    } catch {}
  } else {
    window.sessionStorage.removeItem(LOCAL_SESSION_TAB_KEY);
    window.localStorage.removeItem(LOCAL_SESSION_PERSIST_KEY);
    try {
      document.cookie = `melodi_local_user_id=; path=/; max-age=0; SameSite=Lax`;
    } catch {}
  }
}

// Strict RLS validation helpers for Local Engine
export function assertActiveMemberLocal(
  db: LocalDatabaseState,
  coupleId: string,
  userId: string | null
): void {
  if (!userId) {
    throw new Error("RLS Violation: Authentication required.");
  }
  const isMember = db.couple_members.some(
    (m) => m.couple_id === coupleId && m.user_id === userId && m.is_active
  );
  if (!isMember) {
    throw new Error(
      "RLS Policy Violation: Access denied. You are not an active member of this couple workspace."
    );
  }
}

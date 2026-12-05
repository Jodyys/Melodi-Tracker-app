import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { Category } from "@/types/database";
import { DEFAULT_CATEGORIES } from "@/utils/categories";
import { assertActiveMemberLocal, createUUID, getLocalSessionUserId, readLocalDb, syncFromServerLocalDb, writeLocalDb } from "./localStore";

// ============================================================================
// COUPLE CATEGORIES CRUD
// ============================================================================

export async function createCoupleCategory(
  coupleId: string,
  payload: {
    name: string;
    type: "expense" | "income";
    icon: string;
    color: string;
  }
): Promise<Category> {
  const supabase = getSupabaseBrowserClient();
  const cleanName = payload.name.trim();
  const now = new Date().toISOString();

  if (supabase) {
    const { data, error } = await supabase
      .from("categories")
      .insert({
        couple_id: coupleId,
        name: cleanName,
        type: payload.type,
        icon: payload.icon,
        color: payload.color,
        is_default: false,
      })
      .select("*")
      .single();

    if (error) throw new Error(error.message);
    return data as Category;
  }

  const userId = getLocalSessionUserId();
  const db = readLocalDb();
  let resolvedCoupleId: string | null = coupleId;
  if (!resolvedCoupleId || resolvedCoupleId === "local-couple-workspace") {
    const activeMem = db.couple_members.find((m) => m.user_id === userId && m.is_active);
    resolvedCoupleId = activeMem ? activeMem.couple_id : null;
  }

  try {
    if (userId && resolvedCoupleId) assertActiveMemberLocal(db, resolvedCoupleId, userId);
  } catch {
    // Non-blocking in local mode
  }

  const newCategory: Category = {
    id: createUUID(),
    couple_id: resolvedCoupleId,
    name: cleanName,
    type: payload.type,
    icon: payload.icon,
    color: payload.color,
    is_default: false,
    created_at: now,
    updated_at: now,
  };

  db.categories.push(newCategory);
  writeLocalDb(
    db,
    {
      table: "categories",
      eventType: "INSERT",
      coupleId: resolvedCoupleId || "local-couple-workspace",
      timestamp: now,
    },
    true
  );

  if (typeof window !== "undefined") {
    try {
      await fetch("/api/local-db", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "save_category", category: newCategory }),
      });
    } catch {
      // Ignore network errors in local offline mode
    }
  }

  return newCategory;
}

export async function updateCoupleCategory(
  coupleId: string,
  categoryId: string,
  updates: Partial<{
    name: string;
    type: "expense" | "income";
    icon: string;
    color: string;
  }>
): Promise<Category> {
  const supabase = getSupabaseBrowserClient();
  const patch: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  if (updates.name !== undefined) patch.name = updates.name.trim();
  if (updates.type !== undefined) patch.type = updates.type;
  if (updates.icon !== undefined) patch.icon = updates.icon;
  if (updates.color !== undefined) patch.color = updates.color;

  if (supabase) {
    const { data, error } = await supabase
      .from("categories")
      .update(patch)
      .eq("id", categoryId)
      .select("*")
      .single();

    if (error) throw new Error(error.message);
    return data as Category;
  }

  const userId = getLocalSessionUserId();
  const db = readLocalDb();
  try {
    if (userId) assertActiveMemberLocal(db, coupleId, userId);
  } catch {
    // Non-blocking in local mode
  }

  const idx = db.categories.findIndex((c) => c.id === categoryId);
  if (idx === -1) {
    // If it was a default category not yet in db.categories, add it with overrides
    const defaultFound = DEFAULT_CATEGORIES.find((c) => c.id === categoryId);
    if (defaultFound) {
      const mergedDefault: Category = {
        ...defaultFound,
        ...(patch as Partial<Category>),
        id: categoryId,
        couple_id: coupleId,
        is_default: false,
        updated_at: new Date().toISOString(),
      };
      db.categories.push(mergedDefault);
      writeLocalDb(db, { table: "categories", eventType: "UPDATE", coupleId, timestamp: new Date().toISOString() }, true);
      if (typeof window !== "undefined") {
        try {
          await fetch("/api/local-db", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "save_category", category: mergedDefault }),
          });
        } catch {}
      }
      return mergedDefault;
    }
    throw new Error("Kategori tidak ditemukan.");
  }

  db.categories[idx] = {
    ...db.categories[idx],
    ...(patch as Partial<Category>),
  };

  writeLocalDb(
    db,
    {
      table: "categories",
      eventType: "UPDATE",
      coupleId,
      timestamp: new Date().toISOString(),
    },
    true
  );

  if (typeof window !== "undefined") {
    try {
      await fetch("/api/local-db", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "save_category", category: db.categories[idx] }),
      });
    } catch {
      // Ignore network errors
    }
  }

  return db.categories[idx];
}

export async function deleteCoupleCategory(
  coupleId: string,
  categoryId: string
): Promise<void> {
  const supabase = getSupabaseBrowserClient();

  if (supabase) {
    const { error } = await supabase
      .from("categories")
      .delete()
      .eq("id", categoryId);
    if (error) throw new Error(error.message);
    return;
  }

  const userId = getLocalSessionUserId();
  const db = readLocalDb();
  try {
    if (userId) assertActiveMemberLocal(db, coupleId, userId);
  } catch {
    // Non-blocking in local mode
  }

  db.deletedCategoryIds = Array.from(new Set([...(db.deletedCategoryIds ?? []), categoryId]));
  db.categories = db.categories.filter((c) => c.id !== categoryId);
  writeLocalDb(
    db,
    {
      table: "categories",
      eventType: "DELETE",
      coupleId,
      timestamp: new Date().toISOString(),
    },
    true
  );

  if (typeof window !== "undefined") {
    try {
      await fetch("/api/local-db", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "delete_category", categoryId }),
      });
    } catch {
      // Ignore network errors
    }
  }
}

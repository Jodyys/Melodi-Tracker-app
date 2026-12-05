import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { Budget } from "@/types/database";
import { assertActiveMemberLocal, createUUID, getLocalSessionUserId, readLocalDb, syncFromServerLocalDb, writeLocalDb } from "./localStore";

// ============================================================================
// BUDGET MANAGEMENT SERVICES
// ============================================================================

export async function upsertCoupleBudget(
  coupleId: string,
  payload: {
    category_id: string | null;
    month_year: string;
    amount_limit: number;
  }
): Promise<Budget> {
  const cleanLimit = Math.round(Number(payload.amount_limit));
  const categoryId = payload.category_id ? payload.category_id : null;
  const supabase = getSupabaseBrowserClient();

  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error("Authentication required.");

    // Check if budget already exists for (couple_id, month_year, category_id)
    let query = supabase
      .from("budgets")
      .select("id")
      .eq("couple_id", coupleId)
      .eq("month_year", payload.month_year);

    if (categoryId === null) {
      query = query.is("category_id", null);
    } else {
      query = query.eq("category_id", categoryId);
    }

    const { data: existing } = await query.maybeSingle();

    if (existing?.id) {
      const { data, error } = await supabase
        .from("budgets")
        .update({
          amount_limit: cleanLimit,
          updated_at: new Date().toISOString(),
        })
        .eq("id", existing.id)
        .select("*")
        .single();

      if (error) throw new Error(error.message);
      return { ...(data as Budget), amount_limit: Number(data.amount_limit) };
    } else {
      const { data, error } = await supabase
        .from("budgets")
        .insert({
          couple_id: coupleId,
          category_id: categoryId,
          month_year: payload.month_year,
          amount_limit: cleanLimit,
          created_by: user.id,
        })
        .select("*")
        .single();

      if (error) throw new Error(error.message);
      return { ...(data as Budget), amount_limit: Number(data.amount_limit) };
    }
  }

  const userId = getLocalSessionUserId();
  const db = readLocalDb();
  assertActiveMemberLocal(db, coupleId, userId);

  const now = new Date().toISOString();
  const existingIdx = db.budgets.findIndex(
    (b) =>
      b.couple_id === coupleId &&
      b.month_year === payload.month_year &&
      (b.category_id ?? null) === categoryId
  );

  if (existingIdx !== -1) {
    db.budgets[existingIdx] = {
      ...db.budgets[existingIdx],
      amount_limit: cleanLimit,
      updated_at: now,
    };
    writeLocalDb(db, {
      table: "budgets",
      eventType: "UPDATE",
      coupleId,
      timestamp: now,
    });
    return db.budgets[existingIdx];
  }

  const newBudget: Budget = {
    id: createUUID(),
    couple_id: coupleId,
    category_id: categoryId,
    month_year: payload.month_year,
    amount_limit: cleanLimit,
    created_by: userId!,
    created_at: now,
    updated_at: now,
  };

  db.budgets.push(newBudget);
  writeLocalDb(db, {
    table: "budgets",
    eventType: "INSERT",
    coupleId,
    timestamp: now,
  });

  return newBudget;
}

export async function deleteCoupleBudget(
  coupleId: string,
  budgetId: string
): Promise<void> {
  const supabase = getSupabaseBrowserClient();

  if (supabase) {
    const { error } = await supabase
      .from("budgets")
      .delete()
      .eq("id", budgetId)
      .eq("couple_id", coupleId);
    if (error) throw new Error(error.message);
    return;
  }

  const userId = getLocalSessionUserId();
  const db = readLocalDb();
  assertActiveMemberLocal(db, coupleId, userId);

  db.budgets = db.budgets.filter(
    (b) => !(b.id === budgetId && b.couple_id === coupleId)
  );
  writeLocalDb(db, {
    table: "budgets",
    eventType: "DELETE",
    coupleId,
    timestamp: new Date().toISOString(),
  });
}

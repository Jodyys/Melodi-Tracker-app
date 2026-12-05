import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { DreamPlannerSettings, SavingsGoal } from "@/types/database";
import { assertActiveMemberLocal, createUUID, getLocalSessionUserId, readLocalDb, syncFromServerLocalDb, writeLocalDb } from "./localStore";

// ============================================================================
// SAVINGS GOALS SERVICES
// ============================================================================

export async function createCoupleSavingsGoal(
  coupleId: string,
  payload: {
    name: string;
    target_amount: number;
    current_amount: number;
    target_date?: string;
    icon: string;
    color: string;
    notes?: string;
  }
): Promise<SavingsGoal> {
  const cleanTarget = Math.round(Number(payload.target_amount));
  const cleanCurrent = Math.max(0, Math.round(Number(payload.current_amount || 0)));
  const supabase = getSupabaseBrowserClient();

  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error("Authentication required.");

    const { data, error } = await supabase
      .from("savings_goals")
      .insert({
        couple_id: coupleId,
        name: payload.name.trim(),
        target_amount: cleanTarget,
        current_amount: cleanCurrent,
        target_date: payload.target_date || null,
        icon: payload.icon || "Sparkles",
        color: payload.color || "#B9A3FF",
        notes: payload.notes?.trim() || "",
        created_by: user.id,
      })
      .select("*")
      .single();

    if (error) throw new Error(error.message);
    return {
      ...(data as SavingsGoal),
      target_amount: Number(data.target_amount),
      current_amount: Number(data.current_amount),
    };
  }

  const userId = getLocalSessionUserId();
  const db = readLocalDb();
  assertActiveMemberLocal(db, coupleId, userId);

  const now = new Date().toISOString();
  const goal: SavingsGoal = {
    id: createUUID(),
    couple_id: coupleId,
    name: payload.name.trim(),
    target_amount: cleanTarget,
    current_amount: cleanCurrent,
    target_date: payload.target_date || null,
    icon: payload.icon || "Sparkles",
    color: payload.color || "#B9A3FF",
    notes: payload.notes?.trim() || "",
    created_by: userId!,
    created_at: now,
    updated_at: now,
  };

  db.savings_goals.unshift(goal);
  writeLocalDb(db, {
    table: "savings_goals",
    eventType: "INSERT",
    coupleId,
    timestamp: now,
  });

  return goal;
}

export async function updateCoupleSavingsGoal(
  coupleId: string,
  goalId: string,
  updates: Partial<{
    name: string;
    target_amount: number;
    current_amount: number;
    target_date: string | null;
    icon: string;
    color: string;
    notes: string;
    contributions: Record<string, number>;
    withdrawn_amount: number;
  }>,
  expectedUpdatedAt?: string
): Promise<SavingsGoal> {
  const supabase = getSupabaseBrowserClient();

  const patch: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  if (updates.name !== undefined) patch.name = updates.name.trim();
  if (updates.target_amount !== undefined)
    patch.target_amount = Math.round(Number(updates.target_amount));
  if (updates.current_amount !== undefined)
    patch.current_amount = Math.max(0, Math.round(Number(updates.current_amount)));
  if (updates.target_date !== undefined) patch.target_date = updates.target_date || null;
  if (updates.icon !== undefined) patch.icon = updates.icon;
  if (updates.color !== undefined) patch.color = updates.color;
  if (updates.notes !== undefined) patch.notes = updates.notes.trim();
  if (updates.withdrawn_amount !== undefined) patch.withdrawn_amount = updates.withdrawn_amount;
  if (updates.contributions !== undefined) patch.contributions = updates.contributions;

  if (supabase) {
    let query = supabase.from("savings_goals").update(patch)
      .eq("id", goalId).eq("couple_id", coupleId);
    if (expectedUpdatedAt) query = query.eq("updated_at", expectedUpdatedAt);
    const { data, error } = await query.select("*").maybeSingle();
    if (!error && !data) throw new Error("Saldo berubah. Buka ulang target dan coba lagi.");

    if (error) throw new Error(error.message);
    return {
      ...(data as SavingsGoal),
      target_amount: Number(data.target_amount),
      current_amount: Number(data.current_amount),
    };
  }

  const userId = getLocalSessionUserId();
  const db = readLocalDb();
  assertActiveMemberLocal(db, coupleId, userId);

  const idx = db.savings_goals.findIndex(
    (g) => g.id === goalId && g.couple_id === coupleId
  );
  if (idx === -1) throw new Error("Savings goal not found.");

  if (expectedUpdatedAt && db.savings_goals[idx].updated_at !== expectedUpdatedAt)
    throw new Error("Saldo berubah. Buka ulang target dan coba lagi.");

  db.savings_goals[idx] = {
    ...db.savings_goals[idx],
    ...(patch as Partial<SavingsGoal>),
  };

  writeLocalDb(db, {
    table: "savings_goals",
    eventType: "UPDATE",
    coupleId,
    timestamp: new Date().toISOString(),
  });

  return db.savings_goals[idx];
}

export async function deleteCoupleSavingsGoal(
  coupleId: string,
  goalId: string
): Promise<void> {
  const supabase = getSupabaseBrowserClient();

  if (supabase) {
    const { error } = await supabase
      .from("savings_goals")
      .delete()
      .eq("id", goalId)
      .eq("couple_id", coupleId);
    if (error) throw new Error(error.message);
    return;
  }

  const userId = getLocalSessionUserId();
  const db = readLocalDb();
  assertActiveMemberLocal(db, coupleId, userId);

  db.savings_goals = db.savings_goals.filter(
    (g) => !(g.id === goalId && g.couple_id === coupleId)
  );
  writeLocalDb(db, {
    table: "savings_goals",
    eventType: "DELETE",
    coupleId,
    timestamp: new Date().toISOString(),
  });
}

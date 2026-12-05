import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { Transaction, TransactionScope } from "@/types/database";
import { assertActiveMemberLocal, createUUID, getLocalSessionUserId, readLocalDb, syncFromServerLocalDb, writeLocalDb } from "./localStore";

// ============================================================================
// TRANSACTION CRUD SERVICES (With strict membership & paid_by validation)
// ============================================================================

export async function createCoupleTransaction(
  coupleId: string,
  payload: {
    type: "income" | "expense";
    scope?: TransactionScope;
    amount: number;
    category_id: string;
    paid_by: string;
    description: string;
    occurred_on: string;
    wallet_name?: string;
  }
): Promise<Transaction> {
  const cleanAmount = Math.round(Number(payload.amount));
  if (!Number.isFinite(cleanAmount) || cleanAmount <= 0) {
    throw new Error("Transaction amount must be a positive IDR integer.");
  }

  const resolvedScope: TransactionScope = payload.scope || "shared";
  const supabase = getSupabaseBrowserClient();

  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error("Authentication required.");

    const { data, error } = await supabase
      .from("transactions")
      .insert({
        couple_id: coupleId,
        created_by: user.id,
        paid_by: payload.paid_by,
        type: payload.type,
        scope: resolvedScope,
        amount: cleanAmount,
        category_id: payload.category_id,
        description: payload.description.trim(),
        occurred_on: payload.occurred_on,
      })
      .select("*")
      .single();

    if (error) throw new Error(error.message);
    return {
      ...(data as Transaction),
      amount: Number(data.amount),
    };
  }

  // Local RLS Engine
  const userId = getLocalSessionUserId();
  const db = readLocalDb();
  assertActiveMemberLocal(db, coupleId, userId);

  // Validate paid_by belongs to the same active couple workspace
  const isPaidByValidPartner = db.couple_members.some(
    (m) => m.couple_id === coupleId && m.user_id === payload.paid_by && m.is_active
  );
  if (!isPaidByValidPartner) {
    throw new Error(
      "RLS Policy Violation: paid_by user does not belong to this couple workspace."
    );
  }

  const now = new Date().toISOString();
  const newTx: Transaction = {
    id: createUUID(),
    couple_id: coupleId,
    created_by: userId!,
    paid_by: payload.paid_by,
    type: payload.type,
    scope: resolvedScope,
    amount: cleanAmount,
    category_id: payload.category_id,
    description: payload.description.trim(),
    occurred_on: payload.occurred_on,
    wallet_name: payload.wallet_name?.trim() || undefined,
    created_at: now,
    updated_at: now,
  };

  db.transactions.unshift(newTx);
  writeLocalDb(db, {
    table: "transactions",
    eventType: "INSERT",
    coupleId,
    timestamp: now,
  });

  return newTx;
}

export async function updateCoupleTransaction(
  coupleId: string,
  transactionId: string,
  payload: {
    type: "income" | "expense";
    scope?: TransactionScope;
    amount: number;
    category_id: string;
    paid_by: string;
    description: string;
    occurred_on: string;
    wallet_name?: string;
  }
): Promise<Transaction> {
  const cleanAmount = Math.round(Number(payload.amount));
  if (!Number.isFinite(cleanAmount) || cleanAmount <= 0) {
    throw new Error("Transaction amount must be a positive IDR integer.");
  }

  const supabase = getSupabaseBrowserClient();

  if (supabase) {
    const patch: Record<string, unknown> = {
      paid_by: payload.paid_by,
      type: payload.type,
      amount: cleanAmount,
      category_id: payload.category_id,
      description: payload.description.trim(),
      occurred_on: payload.occurred_on,
      updated_at: new Date().toISOString(),
    };
    if (payload.scope) patch.scope = payload.scope;

    const { data, error } = await supabase
      .from("transactions")
      .update(patch)
      .eq("id", transactionId)
      .eq("couple_id", coupleId)
      .select("*")
      .single();

    if (error) throw new Error(error.message);
    return {
      ...(data as Transaction),
      amount: Number(data.amount),
    };
  }

  const userId = getLocalSessionUserId();
  const db = readLocalDb();
  assertActiveMemberLocal(db, coupleId, userId);

  const isPaidByValidPartner = db.couple_members.some(
    (m) => m.couple_id === coupleId && m.user_id === payload.paid_by && m.is_active
  );
  if (!isPaidByValidPartner) {
    throw new Error(
      "RLS Policy Violation: paid_by user does not belong to this couple workspace."
    );
  }

  const idx = db.transactions.findIndex(
    (t) => t.id === transactionId && t.couple_id === coupleId
  );
  if (idx === -1) {
    throw new Error("Transaction not found in your couple workspace.");
  }

  const now = new Date().toISOString();
  db.transactions[idx] = {
    ...db.transactions[idx],
    type: payload.type,
    scope: payload.scope || db.transactions[idx].scope || "shared",
    amount: cleanAmount,
    category_id: payload.category_id,
    paid_by: payload.paid_by,
    description: payload.description.trim(),
    occurred_on: payload.occurred_on,
    updated_at: now,
  };

  writeLocalDb(db, {
    table: "transactions",
    eventType: "UPDATE",
    coupleId,
    timestamp: now,
  });

  return db.transactions[idx];
}

export async function deleteCoupleTransaction(
  coupleId: string,
  transactionId: string
): Promise<void> {
  const supabase = getSupabaseBrowserClient();

  if (supabase) {
    const { error } = await supabase
      .from("transactions")
      .delete()
      .eq("id", transactionId)
      .eq("couple_id", coupleId);

    if (error) throw new Error(error.message);
    return;
  }

  // Local RLS Engine: Delete locally and explicitly tell server endpoint
  const db = readLocalDb();
  if (!db.transactions.some(t => t.id === transactionId && t.couple_id === coupleId)) return;
  db.deletedTransactionIds = Array.from(new Set([...(db.deletedTransactionIds ?? []), transactionId]));
  db.transactions = db.transactions.filter(t => t.id !== transactionId);

  // Write locally, skip generic sync to avoid race condition revive
  writeLocalDb(
    db,
    {
      table: "transactions",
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
        body: JSON.stringify({
          action: "delete_transaction",
          transactionId,
          coupleId,
        }),
      });
    } catch {
      // Ignore network errors in local offline mode
    }
  }
}

export async function toggleTransactionReaction(
  coupleId: string,
  transactionId: string,
  emoji: string
): Promise<Transaction> {
  const supabase = getSupabaseBrowserClient();

  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error("Unauthorized: you must be signed in.");
    const activeUserId = user.id;

    const { data: currentTx, error: fetchErr } = await supabase
      .from("transactions")
      .select("reactions")
      .eq("id", transactionId)
      .eq("couple_id", coupleId)
      .single();

    if (fetchErr) throw new Error(fetchErr.message);

    const prevReactions = ((currentTx?.reactions as Record<string, string>) || {});
    const nextReactions: Record<string, string> = { ...prevReactions };

    if (nextReactions[activeUserId] === emoji) {
      delete nextReactions[activeUserId];
    } else {
      nextReactions[activeUserId] = emoji;
    }

    const { data, error } = await supabase
      .from("transactions")
      .update({
        reactions: nextReactions,
        updated_at: new Date().toISOString(),
      })
      .eq("id", transactionId)
      .eq("couple_id", coupleId)
      .select("*")
      .single();

    if (error) throw new Error(error.message);
    return {
      ...(data as Transaction),
      amount: Number(data.amount),
    };
  }

  const userId = getLocalSessionUserId();
  const db = readLocalDb();
  assertActiveMemberLocal(db, coupleId, userId);
  const activeUserId = userId || db.profiles[0]?.id || "local-user";

  const idx = db.transactions.findIndex(
    (t) => t.id === transactionId && t.couple_id === coupleId
  );
  if (idx === -1) {
    throw new Error("Transaction not found in your couple workspace.");
  }

  const prevReactions = ((db.transactions[idx].reactions as Record<string, string>) || {});
  const nextReactions: Record<string, string> = { ...prevReactions };

  if (nextReactions[activeUserId] === emoji) {
    delete nextReactions[activeUserId];
  } else {
    nextReactions[activeUserId] = emoji;
  }

  const now = new Date().toISOString();
  db.transactions[idx] = {
    ...db.transactions[idx],
    reactions: nextReactions,
    updated_at: now,
  };

  writeLocalDb(db, {
    table: "transactions",
    eventType: "UPDATE",
    coupleId,
    timestamp: now,
  });

  return db.transactions[idx];
}

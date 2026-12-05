import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { RecurringBill } from "@/types/database";
import { createUUID } from "./localStore";

const storageKey = (coupleId: string) => `melodi_recurring_bills_${coupleId}`;
const migratedKey = (coupleId: string) => `${storageKey(coupleId)}_supabase_migrated`;

function readLocalBills(coupleId: string): RecurringBill[] {
  try {
    const raw = localStorage.getItem(storageKey(coupleId));
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalBills(coupleId: string, bills: RecurringBill[]) {
  localStorage.setItem(storageKey(coupleId), JSON.stringify(bills));
}

export async function fetchCoupleRecurringBills(coupleId: string): Promise<RecurringBill[]> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return readLocalBills(coupleId);

  let { data, error } = await supabase
    .from("recurring_bills")
    .select("*")
    .eq("couple_id", coupleId)
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);

  // Import old browser-only bills once, and only when the shared table is empty.
  if (!data?.length && !localStorage.getItem(migratedKey(coupleId))) {
    const legacyBills = readLocalBills(coupleId);
    if (legacyBills.length) {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Authentication required.");
      const rows = legacyBills.map((bill) => ({
        ...bill,
        id: createUUID(),
        created_by: user.id,
      }));
      const { error: importError } = await supabase.from("recurring_bills").insert(rows);
      if (importError) throw new Error(importError.message);
      writeLocalBills(coupleId, rows);
      localStorage.setItem(migratedKey(coupleId), "true");
      ({ data, error } = await supabase
        .from("recurring_bills")
        .select("*")
        .eq("couple_id", coupleId)
        .order("created_at", { ascending: false }));
      if (error) throw new Error(error.message);
    } else {
      localStorage.setItem(migratedKey(coupleId), "true");
    }
  }

  return (data ?? []).map((bill) => ({ ...bill, amount: Number(bill.amount) })) as RecurringBill[];
}

export async function createCoupleRecurringBill(bill: RecurringBill): Promise<RecurringBill> {
  const insertBill = bill.id.startsWith("bill_") ? { ...bill, id: createUUID() } : bill;
  const supabase = getSupabaseBrowserClient();
  if (supabase) {
    const { data, error } = await supabase.from("recurring_bills").insert(insertBill).select("*").single();
    if (error) throw new Error(error.message);
    return { ...data, amount: Number(data.amount) } as RecurringBill;
  }

  const bills = readLocalBills(insertBill.couple_id);
  writeLocalBills(insertBill.couple_id, [insertBill, ...bills]);
  return insertBill;
}

export async function updateCoupleRecurringBill(
  coupleId: string,
  billId: string,
  updates: Partial<RecurringBill>
): Promise<void> {
  const supabase = getSupabaseBrowserClient();
  if (supabase) {
    const { error } = await supabase.from("recurring_bills")
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq("couple_id", coupleId)
      .eq("id", billId);
    if (error) throw new Error(error.message);
    return;
  }

  writeLocalBills(coupleId, readLocalBills(coupleId).map((bill) =>
    bill.id === billId ? { ...bill, ...updates, updated_at: new Date().toISOString() } : bill
  ));
}

export async function deleteCoupleRecurringBill(coupleId: string, billId: string): Promise<void> {
  const supabase = getSupabaseBrowserClient();
  if (supabase) {
    const { error } = await supabase.from("recurring_bills").delete().eq("couple_id", coupleId).eq("id", billId);
    if (error) throw new Error(error.message);
    return;
  }

  writeLocalBills(coupleId, readLocalBills(coupleId).filter((bill) => bill.id !== billId));
}

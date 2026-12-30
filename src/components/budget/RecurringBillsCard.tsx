"use client";

import React, { useEffect, useState } from "react";
import { CalendarClock, CheckCircle2, Pencil, Plus, Repeat, Trash2 } from "lucide-react";
import { useCoupleWorkspace } from "@/hooks/useCoupleWorkspace";
import { RecurringBill } from "@/types/database";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { NeoCard } from "@/components/ui/NeoDesignSystem";
import {
  createCoupleRecurringBill,
  deleteCoupleRecurringBill,
  fetchCoupleRecurringBills,
  updateCoupleRecurringBill,
} from "@/services/melodiService";
import {
  formatIDR,
  formatIDRInputDisplay,
  parseIDRInput,
} from "@/utils/currency";

function normalizeYearMonth(input: string): string {
  const trimmed = (input || "").trim();
  const match = trimmed.match(/^(\d{4})-(\d{1,2})/);
  if (match) {
    const year = match[1];
    const monthNum = Math.min(12, Math.max(1, parseInt(match[2], 10)));
    return `${year}-${String(monthNum).padStart(2, "0")}`;
  }
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

export function RecurringBillsCard() {
  const {
    couple,
    profile,
    members,
    categories,
    selectedMonth,
    addTransaction,
    lastRealtimeEvent,
  } = useCoupleWorkspace();

  const expenseCategories = categories.filter((c) => c.type === "expense");
  const [bills, setBills] = useState<RecurringBill[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [editingBillId, setEditingBillId] = useState<string | null>(null);
  const [billName, setBillName] = useState("");
  const [amountDisplay, setAmountDisplay] = useState("");
  const [dueDay, setDueDay] = useState("1");
  const [categoryId, setCategoryId] = useState("");
  const [paidBy, setPaidBy] = useState("");
  const [payingId, setPayingId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const safeMonth = normalizeYearMonth(selectedMonth);

  useEffect(() => {
    if (!couple?.id) {
      setBills([]);
      return;
    }
    let active = true;
    fetchCoupleRecurringBills(couple.id)
      .then((data) => { if (active) setBills(data); })
      .catch((error: unknown) => {
        if (active) setStatusMsg(error instanceof Error ? error.message : "Tagihan gagal dimuat.");
      });
    return () => { active = false; };
  }, [couple?.id, lastRealtimeEvent?.table, lastRealtimeEvent?.timestamp]);

  useEffect(() => {
    if (!categoryId && expenseCategories.length > 0) {
      const billsCat =
        expenseCategories.find((c) => c.name.toLowerCase().includes("bill")) ||
        expenseCategories[0];
      setCategoryId(billsCat.id);
    }
  }, [categoryId, expenseCategories]);

  useEffect(() => {
    if (!paidBy && profile?.id) {
      setPaidBy(profile.id);
    }
  }, [paidBy, profile?.id]);

  const resetForm = () => {
    setEditingBillId(null);
    setBillName("");
    setAmountDisplay("");
    setDueDay("1");
    setIsAdding(false);
  };

  const handleStartEdit = (bill: RecurringBill) => {
    setEditingBillId(bill.id);
    setBillName(bill.name);
    setAmountDisplay(formatIDRInputDisplay(Math.round(Number(bill.amount) || 0)));
    setDueDay(String(bill.due_day || 1));
    setCategoryId(bill.category_id);
    setPaidBy(bill.paid_by);
    setIsAdding(true);
    setStatusMsg(null);
  };

  const handleAddBill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couple || !profile) return;
    const amt = Math.round(parseIDRInput(amountDisplay));
    const trimmedName = billName.trim().slice(0, 120);
    if (!trimmedName || amt <= 0) return;

    const clampedDay = Math.min(31, Math.max(1, parseInt(dueDay, 10) || 1));
    const resolvedCategoryId = categoryId || expenseCategories[0]?.id || "";
    const resolvedPaidBy = paidBy || profile.id;

    if (editingBillId) {
      try {
        const updates: Partial<RecurringBill> = {
          name: trimmedName,
          amount: amt,
          due_day: clampedDay,
          category_id: resolvedCategoryId,
          paid_by: resolvedPaidBy,
        };
        await updateCoupleRecurringBill(couple.id, editingBillId, updates);
        setBills((current) =>
          current.map((b) => (b.id === editingBillId ? { ...b, ...updates } : b))
        );
        resetForm();
        setStatusMsg(`Tagihan rutin "${trimmedName}" berhasil diperbarui!`);
      } catch (error) {
        setStatusMsg(error instanceof Error ? error.message : "Tagihan gagal diperbarui.");
      }
      return;
    }

    const now = new Date().toISOString();
    const newBill: RecurringBill = {
      id: `bill_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      couple_id: couple.id,
      name: trimmedName,
      amount: amt,
      category_id: resolvedCategoryId,
      due_day: clampedDay,
      paid_by: resolvedPaidBy,
      scope: "shared",
      created_by: profile.id,
      created_at: now,
      updated_at: now,
    };

    try {
      const saved = await createCoupleRecurringBill(newBill);
      setBills((current) => [saved, ...current]);
      resetForm();
      setStatusMsg(`Tagihan rutin "${saved.name}" berhasil ditambahkan!`);
    } catch (error) {
      setStatusMsg(error instanceof Error ? error.message : "Tagihan gagal disimpan.");
    }
  };

  const handlePayOneClick = async (bill: RecurringBill) => {
    if (!couple || payingId) return;
    setPayingId(bill.id);
    setStatusMsg(null);
    try {
      const [year, month] = safeMonth.split("-").map(Number);
      const lastDay = new Date(year, month, 0).getDate();
      const clampedDue = Math.min(31, Math.max(1, Number(bill.due_day) || 1));
      const dayStr = String(Math.min(lastDay, clampedDue)).padStart(2, "0");
      await addTransaction({
        type: "expense",
        scope: bill.scope === "personal" ? "personal" : "shared",
        amount: Math.max(1, Math.round(Number(bill.amount) || 0)),
        category_id: bill.category_id,
        paid_by: bill.paid_by,
        description: bill.name,
        occurred_on: `${safeMonth}-${dayStr}`,
      });
      await updateCoupleRecurringBill(couple.id, bill.id, {
        last_paid_month: safeMonth,
      });
      setBills((current) =>
        current.map((b) =>
          b.id === bill.id ? { ...b, last_paid_month: safeMonth } : b
        )
      );
      setStatusMsg(`"${bill.name}" (${formatIDR(bill.amount)}) tercatat untuk bulan ini!`);
    } catch (error) {
      setStatusMsg(error instanceof Error ? error.message : "Tagihan gagal dicatat.");
    } finally {
      setPayingId(null);
    }
  };

  const handleDeleteBill = async (id: string) => {
    if (!couple) return;
    try {
      await deleteCoupleRecurringBill(couple.id, id);
      setBills((current) => current.filter((bill) => bill.id !== id));
      if (editingBillId === id) resetForm();
      setStatusMsg("Tagihan rutin dihapus.");
    } catch (error) {
      setStatusMsg(error instanceof Error ? error.message : "Tagihan gagal dihapus.");
    }
  };

  if (!couple) return null;

  return (
    <NeoCard className="p-4 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl border-2 border-d2-dark bg-d2-lavender shadow-neo-sm shrink-0">
            <Repeat size={18} />
          </span>
          <div>
            <h2 className="font-display text-base sm:text-lg font-black text-d2-dark">
              Tagihan Rutin Bulanan
            </h2>
            <p className="text-xs font-bold text-d2-muted">
              Kosan, WiFi, listrik, atau langganan — catat 1-klik tiap bulan!
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsAdding((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-xl border-2 border-d2-dark bg-d2-butter px-3 py-1.5 text-xs font-black text-d2-dark shadow-neo-sm transition-transform duration-75 active:scale-95"
        >
          <Plus size={14} strokeWidth={2.8} />
          <span>{isAdding ? "Tutup" : "Tambah Tagihan"}</span>
        </button>
      </div>

      {statusMsg && (
        <div className="rounded-xl border-2 border-d2-dark bg-d2-mint px-3 py-2 text-xs font-black text-d2-dark flex items-center gap-2">
          <CheckCircle2 size={14} className="shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}

      {isAdding && (
        <form
          onSubmit={handleAddBill}
          className="rounded-2xl border-2 border-d2-dark bg-d2-cream p-3.5 sm:p-4 space-y-3"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-black uppercase text-d2-muted mb-1">
                Nama Tagihan
              </label>
              <input
                type="text"
                required
                placeholder="Contoh: Bayar Kosan, WiFi Biznet"
                value={billName}
                onChange={(e) => setBillName(e.target.value)}
                className="w-full rounded-xl border-2 border-d2-dark bg-white px-3 py-2 text-xs sm:text-sm font-extrabold text-d2-dark focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-black uppercase text-d2-muted mb-1">
                Nominal (Rp)
              </label>
              <input
                type="text"
                inputMode="numeric"
                required
                placeholder="1.500.000"
                value={amountDisplay}
                onChange={(e) => {
                  const n = parseIDRInput(e.target.value);
                  setAmountDisplay(n > 0 ? formatIDRInputDisplay(n) : "");
                }}
                className="w-full rounded-xl border-2 border-d2-dark bg-white px-3 py-2 text-xs sm:text-sm font-extrabold text-d2-dark focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-black uppercase text-d2-muted mb-1">
                Jatuh Tempo (Tgl 1–31)
              </label>
              <input
                type="number"
                min={1}
                max={31}
                value={dueDay}
                onChange={(e) => setDueDay(e.target.value)}
                className="w-full rounded-xl border-2 border-d2-dark bg-white px-3 py-2 text-xs sm:text-sm font-extrabold text-d2-dark focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-black uppercase text-d2-muted mb-1">
                Kategori
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full rounded-xl border-2 border-d2-dark bg-white px-3 py-2 text-xs sm:text-sm font-extrabold text-d2-dark focus:outline-none"
              >
                {expenseCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-black uppercase text-d2-muted mb-1">
                Dibayar Oleh
              </label>
              <select
                value={paidBy}
                onChange={(e) => setPaidBy(e.target.value)}
                className="w-full rounded-xl border-2 border-d2-dark bg-white px-3 py-2 text-xs sm:text-sm font-extrabold text-d2-dark focus:outline-none"
              >
                {members.map((m) => (
                  <option key={m.user_id} value={m.user_id}>
                    {m.profile?.full_name || "Partner"}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            {editingBillId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-xl border-2 border-d2-dark bg-white px-4 py-2 text-xs font-black text-d2-dark transition-transform duration-75 active:scale-95"
              >
                Batal
              </button>
            )}
            <button
              type="submit"
              className="rounded-xl border-2 border-d2-dark bg-d2-mint px-4 py-2 text-xs font-black text-d2-dark shadow-neo-sm transition-transform duration-75 active:scale-95"
            >
              {editingBillId ? "Perbarui Tagihan" : "Simpan Tagihan Rutin"}
            </button>
          </div>
        </form>
      )}

      {bills.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-d2-dark/25 bg-d2-cream/60 p-5 text-center text-xs font-bold text-d2-muted">
          Belum ada tagihan rutin. Klik <strong>+ Tambah Tagihan</strong> untuk kosan, WiFi, atau langganan bulanan.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {bills.map((bill) => {
            const cat = categories.find((c) => c.id === bill.category_id);
            const payer = members.find((m) => m.user_id === bill.paid_by);
            const isPaidThisMonth = bill.last_paid_month === safeMonth;

            return (
              <div
                key={bill.id}
                className="rounded-2xl border-2 border-d2-dark bg-d2-cream p-3.5 flex flex-col justify-between gap-3 shadow-neo-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <CategoryIcon
                      iconName={cat?.icon}
                      categoryName={cat?.name}
                      color={cat?.color}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <p className="font-display text-sm font-black text-d2-dark truncate">
                        {bill.name}
                      </p>
                      <p className="text-[11px] font-bold text-d2-muted flex items-center gap-1">
                        <CalendarClock size={11} />
                        <span>
                          Tgl {bill.due_day} • {payer?.profile?.full_name.split(" ")[0] || "Partner"}
                        </span>
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleStartEdit(bill)}
                      className="h-7 w-7 flex items-center justify-center rounded-lg border border-d2-dark/30 bg-white text-d2-dark hover:bg-d2-butter"
                      title="Edit tagihan rutin"
                    >
                      <Pencil size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteBill(bill.id)}
                      className="h-7 w-7 flex items-center justify-center rounded-lg border border-d2-dark/30 bg-white text-d2-dark hover:bg-d2-coral-light"
                      title="Hapus tagihan rutin"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-d2-dark/10">
                  <span className="font-display text-sm font-black text-d2-dark tabular-nums">
                    {formatIDR(bill.amount)}
                  </span>

                  {isPaidThisMonth ? (
                    <span className="inline-flex items-center gap-1 rounded-xl border-2 border-d2-dark bg-d2-mint px-2.5 py-1 text-[11px] font-black text-d2-dark">
                      <CheckCircle2 size={12} />
                      <span>Sudah Dicatat</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={payingId === bill.id}
                      onClick={() => handlePayOneClick(bill)}
                      className="inline-flex items-center gap-1 rounded-xl border-2 border-d2-dark bg-d2-butter px-3 py-1 text-[11px] font-black text-d2-dark shadow-neo-sm transition-transform duration-75 active:scale-95 disabled:opacity-50"
                    >
                      <span>{payingId === bill.id ? "Mencatat..." : "⚡ Catat 1-Klik"}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </NeoCard>
  );
}

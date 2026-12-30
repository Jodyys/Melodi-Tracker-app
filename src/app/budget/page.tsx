"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { format, parseISO } from "date-fns";
import {
  AlertTriangle,
  CheckCircle2,
  History,
  Plus,
  Trash2,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { RecurringBillsCard } from "@/components/budget/RecurringBillsCard";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { CapyNavIcon } from "@/components/ui/CapyNavIcon";
import {
  CapyAiSummaryCard,
  CoralPageHeader,
  NeoCard,
  PeriodFilterMode,
} from "@/components/ui/NeoDesignSystem";
import { useCoupleWorkspace } from "@/hooks/useCoupleWorkspace";
import { useLanguage } from "@/hooks/useLanguage";
import {
  calculateCategoryBreakdown,
  calculateCombinedTotals,
  filterTransactionsByMonth,
} from "@/utils/analytics";
import {
  formatIDR,
  formatIDRInputDisplay,
  parseIDRInput,
} from "@/utils/currency";

export default function BudgetPage() {
  const {
    couple,
    members,
    categories,
    transactions,
    budgets,
    selectedMonth,
    setSelectedMonth,
    saveBudget,
    removeBudget,
  } = useCoupleWorkspace();

  const { language, t } = useLanguage();
  const [periodMode, setPeriodMode] = useState<PeriodFilterMode>("month");
  const [selectedCategoryId, setSelectedCategoryId] =
    useState<string>("overall");
  const [amountDisplay, setAmountDisplay] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const expenseCategories = useMemo(
    () => categories.filter((c) => c.type === "expense"),
    [categories]
  );

  const monthTransactions = useMemo(
    () => filterTransactionsByMonth(transactions, selectedMonth),
    [transactions, selectedMonth]
  );

  const monthTotals = useMemo(
    () => calculateCombinedTotals(monthTransactions),
    [monthTransactions]
  );

  const categorySpendMap = useMemo(() => {
    const breakdown = calculateCategoryBreakdown(
      monthTransactions,
      categories,
      "expense"
    );
    const map = new Map<string, number>();
    breakdown.forEach((b) => map.set(b.categoryId, b.totalAmount));
    return map;
  }, [monthTransactions, categories]);

  const monthBudgets = useMemo(
    () => budgets.filter((b) => b.month_year === selectedMonth),
    [budgets, selectedMonth]
  );

  const overallBudget = useMemo(
    () => monthBudgets.find((b) => b.category_id === null) ?? null,
    [monthBudgets]
  );

  const categoryBudgets = useMemo(
    () => monthBudgets.filter((b) => b.category_id !== null),
    [monthBudgets]
  );

  const monthlyHistory = useMemo(() => {
    const overallRows = budgets
      .filter((b) => b.category_id === null)
      .sort((a, b) => b.month_year.localeCompare(a.month_year));

    return overallRows.map((b) => {
      const mTx = filterTransactionsByMonth(transactions, b.month_year);
      const { totalExpenses } = calculateCombinedTotals(mTx);
      const pct =
        b.amount_limit > 0
          ? Math.round((totalExpenses / b.amount_limit) * 100)
          : 0;
      return {
        budget: b,
        spent: totalExpenses,
        remaining: b.amount_limit - totalExpenses,
        pct,
      };
    });
  }, [budgets, transactions]);

  const handleSaveBudget = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setErrorMsg(null);

    const amountLimit = parseIDRInput(amountDisplay);
    if (amountLimit <= 0) {
      setErrorMsg("Masukkan nominal budget dalam Rupiah lebih dari Rp0.");
      return;
    }

    setIsSubmitting(true);
    try {
      await saveBudget({
        category_id:
          selectedCategoryId === "overall" ? null : selectedCategoryId,
        month_year: selectedMonth,
        amount_limit: amountLimit,
      });
      setAmountDisplay("");
      setFeedback(
        "Target budget berhasil disimpan & tersinkronisasi dengan pasanganmu! 💖"
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal menyimpan budget."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const overallSpent = monthTotals.totalExpenses;
  const overallLimit = overallBudget?.amount_limit ?? 0;
  const overallRemaining = overallLimit - overallSpent;
  const overallPct =
    overallLimit > 0 ? Math.round((overallSpent / overallLimit) * 100) : 0;

  const memberBudgetSummaries = useMemo(() => {
    const activeMembers = members.filter((member) => member.is_active);
    const sharedLimitPerMember = overallLimit / Math.max(activeMembers.length, 1);
    return activeMembers.map((member) => {
      const spent = monthTransactions
        .filter((transaction) => transaction.type === "expense" && transaction.paid_by === member.user_id)
        .reduce((total, transaction) => total + Number(transaction.amount || 0), 0);
      return {
        name: member.profile?.full_name || "Partner",
        limit: sharedLimitPerMember,
        spent,
        remaining: sharedLimitPerMember - spent,
        percentUsed: sharedLimitPerMember > 0
          ? Math.round((spent / sharedLimitPerMember) * 100)
          : 0,
      };
    });
  }, [members, monthTransactions, overallLimit]);

  return (
    <AppShell>
      <div className="space-y-6">
        <CoralPageHeader
          mascotKind="budget"
          title={t.navBudget}
          subtitle={language === "en" ? "Set monthly and category spending limits for you and your partner" : "Atur batas pengeluaran bulanan & kategori pasanganmu"}
          backHref="/dashboard"
          backLabel={t.kembali}
          monthYear={selectedMonth}
          onMonthChange={setSelectedMonth}
          periodMode={periodMode}
          onPeriodModeChange={setPeriodMode}
        />

        {!couple ? (
          <NeoCard className="p-8 text-center">
            <h2 className="font-display text-xl font-black text-d2-dark">
              Hubungkan Couple Workspace untuk Mengatur Budget
            </h2>
            <Link
              href="/invite"
              className="mt-4 inline-flex items-center gap-2 rounded-2xl border-2 border-d2-dark bg-d2-butter px-5 py-2.5 text-xs font-black text-d2-dark shadow-neo-sm"
            >
              Sambungkan Couple Workspace
            </Link>
          </NeoCard>
        ) : (
          <>
            <section aria-label="Ringkasan budget" className="space-y-3">
              <div className="rounded-3xl border-[2.5px] border-d2-dark bg-d2-tosca p-4 shadow-neo-sm sm:p-6">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-black uppercase tracking-wide">Sisa Budget per Orang</p>
                    <p className="mt-1 max-w-xl text-xs font-semibold">Limit budget berdua dibagi rata. Pemakaian dihitung dari transaksi yang dibayar masing-masing.</p>
                  </div>
                  <CapyNavIcon kind="budget" className="h-14 w-14 shrink-0 sm:h-20 sm:w-20" />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {memberBudgetSummaries.map((member) => (
                    <div key={member.name} className="rounded-2xl border-2 border-d2-dark bg-white/90 p-3.5 sm:p-4">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-black">{member.name}</p>
                        {overallBudget && <span className="shrink-0 rounded-full bg-d2-cream px-2 py-0.5 text-[10px] font-bold">Limit {formatIDR(member.limit)}</span>}
                      </div>
                      {overallBudget ? (
                        <>
                          <div className="mt-3 grid grid-cols-2 gap-2">
                            <div><p className="text-[10px] font-bold uppercase text-d2-muted">Terpakai</p><p className="mt-0.5 text-sm font-black">{formatIDR(member.spent)}</p></div>
                            <div className="text-right"><p className="text-[10px] font-bold uppercase text-d2-muted">Sisa</p><p className={`mt-0.5 text-base font-black ${member.remaining < 0 ? "text-d2-coral" : "text-d2-dark"}`}>{formatIDR(member.remaining)}</p></div>
                          </div>
                          <div className="mt-2 h-2.5 overflow-hidden rounded-full border border-d2-dark bg-d2-cream" role="progressbar" aria-label={`Budget terpakai ${member.name}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.min(100, Math.max(0, member.percentUsed))}>
                            <div className={`h-full ${member.percentUsed >= 100 ? "bg-d2-coral" : "bg-d2-mint"}`} style={{ width: `${Math.min(100, Math.max(0, member.percentUsed))}%` }} />
                          </div>
                          <p className="mt-1 text-right text-[10px] font-bold text-d2-muted">{member.percentUsed}% terpakai</p>
                        </>
                      ) : (
                        <>
                          <p className="mt-2 text-xs font-extrabold text-[#0B0B0D]">Terpakai bulan ini: {formatIDR(member.spent)}</p>
                          <p className="mt-1 text-xs font-semibold">Sisa belum dihitung karena limit bulanan belum diatur.</p>
                          <a href="#budget-form" className="mt-2 inline-flex rounded-xl border-2 border-d2-dark bg-d2-butter px-3 py-1.5 text-xs font-black shadow-neo-sm">Atur budget bulanan</a>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </div>
              {categoryBudgets.length > 0 && <div className="grid gap-3 sm:grid-cols-2">
                {categoryBudgets.slice(0, 4).map(budget => {
                  const category = categories.find(item => item.id === budget.category_id);
                  const spent = categorySpendMap.get(budget.category_id || "") || 0;
                  const pct = budget.amount_limit > 0 ? Math.min(100, Math.round(spent / budget.amount_limit * 100)) : 0;
                  return <div key={budget.id} className="flex items-center gap-3 rounded-2xl border-[2.5px] border-d2-dark bg-white p-3 shadow-neo-sm">
                    <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-d2-butter"><CapyNavIcon kind="budget" className="h-9 w-9" /></div>
                    <div className="min-w-0 flex-1"><div className="flex justify-between gap-2"><strong className="truncate">{category?.name || "Kategori"}</strong><span className="rounded-full bg-d2-butter px-2 text-xs font-black">{pct}%</span></div><p className="text-xs font-semibold">{formatIDR(spent)} / {formatIDR(budget.amount_limit)}</p><div className="mt-2 h-2 overflow-hidden rounded-full border border-d2-dark bg-d2-cream"><div className="h-full bg-d2-mint" style={{ width: `${pct}%` }} /></div></div>
                  </div>;
                })}
              </div>}
            </section>
            {feedback && (
              <div className="rounded-2xl border-2 border-d2-dark bg-d2-mint p-4 text-sm font-black text-d2-dark flex items-center gap-2 shadow-neo-sm">
                <CheckCircle2 size={17} />
                <span>{feedback}</span>
              </div>
            )}

            {errorMsg && (
              <div className="rounded-2xl border-2 border-d2-dark bg-d2-coral-light p-4 text-sm font-black text-d2-dark shadow-neo-sm">
                {errorMsg}
              </div>
            )}

            <CapyAiSummaryCard
              title="Capy & Bara Budget Guard"
              mascotPose={
                !overallBudget
                  ? "bread"
                  : overallPct >= 100
                  ? "guard"
                  : overallPct >= 80
                  ? "bread"
                  : "onsen"
              }
              message={
                !overallBudget
                  ? "Belum ada batas budget bulanan untuk periode ini. Yuk pasang target budget agar jajan tetap aman terkendali! 💪"
                  : overallPct >= 100
                  ? `Waspada bestie! Pengeluaran bulan ini sudah melampaui budget sebesar ${formatIDR(
                      Math.abs(overallRemaining)
                    )}. Yuk evaluasi pos pengeluaran! 🚨`
                  : `Terpakai ${overallPct}% dari budget bulanan. Sisa ruang jajan aman kalian: ${formatIDR(
                      overallRemaining
                    )}! ✨`
              }
            />

            <RecurringBillsCard />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column */}
              <div className="lg:col-span-7 space-y-6">
                <NeoCard className="p-6">
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div>
                      <span className="text-xs font-black uppercase tracking-wider text-d2-muted">
                        {format(parseISO(`${selectedMonth}-01`), "MMMM yyyy")}
                      </span>
                      <h2 className="font-display text-xl font-black text-d2-dark">
                        Budget Bulanan Gabungan
                      </h2>
                    </div>
                    {overallBudget && (
                      <button
                        type="button"
                        onClick={() => removeBudget(overallBudget.id)}
                        title="Hapus budget bulanan"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-xl border-2 border-d2-dark bg-d2-coral-light text-d2-dark"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>

                  {!overallBudget ? (
                    <div className="rounded-2xl border-2 border-dashed border-d2-dark/30 bg-d2-cream p-6 text-center">
                      <p className="font-display text-sm font-black text-d2-dark">
                        Belum ada budget bulanan untuk{" "}
                        {format(parseISO(`${selectedMonth}-01`), "MMMM yyyy")}
                      </p>
                      <p className="mt-1 text-xs font-bold text-d2-muted">
                        Gunakan formulir di sebelah kanan untuk memasang batas
                        pengeluaran bulanan.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {overallPct >= 80 && (
                        <div
                          className={`rounded-2xl border-2 border-d2-dark p-3.5 flex items-center gap-3 text-xs font-black ${
                            overallPct >= 100
                              ? "bg-d2-coral-light"
                              : "bg-d2-butter"
                          }`}
                        >
                          <AlertTriangle size={18} className="shrink-0" />
                          <span>
                            {overallPct >= 100
                              ? `Perhatian: Pengeluaran pasangan telah melewati batas budget sebesar ${formatIDR(
                                  Math.abs(overallRemaining)
                                )}!`
                              : `Pengeluaran sudah mencapai ${overallPct}% dari budget bulanan. Sisa ${formatIDR(
                                  overallRemaining
                                )}.`}
                          </span>
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
                        <div className="rounded-2xl border-2 border-d2-dark bg-d2-cream p-3 sm:p-3.5 shadow-neo-sm flex sm:block items-center justify-between gap-2">
                          <p className="text-[11px] font-black uppercase text-d2-muted">
                            Limit Budget
                          </p>
                          <p className="sm:mt-1 font-display text-sm sm:text-base font-black text-d2-dark">
                            {formatIDR(overallLimit)}
                          </p>
                        </div>

                        <div className="rounded-2xl border-2 border-d2-dark bg-d2-coral-light p-3 sm:p-3.5 shadow-neo-sm flex sm:block items-center justify-between gap-2">
                          <p className="text-[11px] font-black uppercase text-d2-dark/80">
                            Terpakai
                          </p>
                          <p className="sm:mt-1 font-display text-sm sm:text-base font-black text-d2-dark">
                            {formatIDR(overallSpent)}
                          </p>
                        </div>

                        <div className="rounded-2xl border-2 border-d2-dark bg-d2-mint p-3 sm:p-3.5 shadow-neo-sm flex sm:block items-center justify-between gap-2">
                          <p className="text-[11px] font-black uppercase text-d2-dark/80">
                            {overallRemaining >= 0 ? "Sisa Aman" : "Over Budget"}
                          </p>
                          <p className="sm:mt-1 font-display text-sm sm:text-base font-black text-d2-dark">
                            {formatIDR(Math.abs(overallRemaining))}
                          </p>
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-xs font-black text-d2-dark mb-1.5">
                          <span>Progres Pemakaian</span>
                          <span>{overallPct}%</span>
                        </div>
                        <div className="h-4 w-full rounded-full border-2 border-d2-dark bg-d2-cream overflow-hidden">
                          <div
                            style={{ width: `${Math.min(100, overallPct)}%` }}
                            className={`h-full transition-all duration-500 ${
                              overallPct >= 100
                                ? "bg-d2-coral"
                                : overallPct >= 80
                                ? "bg-d2-butter"
                                : "bg-d2-mint"
                            }`}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </NeoCard>

                {/* Category Budgets */}
                <NeoCard className="p-6">
                  <h2 className="font-display text-xl font-black text-d2-dark mb-1">
                    Budget Spesifik per Kategori
                  </h2>
                  <p className="text-xs font-bold text-d2-muted mb-4">
                    Pantau batas pengeluaran untuk tiap kategori seperti Makanan,
                    Belanja, atau Tagihan.
                  </p>

                  {categoryBudgets.length === 0 ? (
                    <div className="rounded-2xl border-2 border-dashed border-d2-dark/30 bg-d2-cream p-6 text-center">
                      <p className="text-sm font-black text-d2-dark">
                        Belum ada budget kategori di bulan ini
                      </p>
                      <p className="mt-1 text-xs font-bold text-d2-muted">
                        Pilih kategori pada form di kanan untuk menambah batas
                        pengeluaran per pos.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3.5">
                      {categoryBudgets.map((b) => {
                        const spent = b.category_id
                          ? categorySpendMap.get(b.category_id) ?? 0
                          : 0;
                        const rem = b.amount_limit - spent;
                        const pct =
                          b.amount_limit > 0
                            ? Math.round((spent / b.amount_limit) * 100)
                            : 0;

                        return (
                          <div
                            key={b.id}
                            className="rounded-2xl border-2 border-d2-dark bg-d2-cream p-4 space-y-2.5 shadow-neo-sm"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2.5">
                                <CategoryIcon
                                  iconName={b.category?.icon}
                                  categoryName={b.category?.name}
                                  color={b.category?.color}
                                  size="md"
                                />
                                <div>
                                  <p className="font-display text-sm font-black text-d2-dark">
                                    {b.category?.name || "Kategori"}
                                  </p>
                                  <p className="text-xs font-bold text-d2-muted">
                                    {formatIDR(spent)} dari{" "}
                                    {formatIDR(b.amount_limit)}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-2">
                                <span
                                  className={`rounded-full border-2 border-d2-dark px-2.5 py-0.5 text-xs font-black ${
                                    pct >= 100
                                      ? "bg-d2-coral-light"
                                      : pct >= 80
                                      ? "bg-d2-butter"
                                      : "bg-d2-mint"
                                  }`}
                                >
                                  {pct}%
                                </span>
                                <button
                                  type="button"
                                  onClick={() => removeBudget(b.id)}
                                  className="text-d2-dark hover:text-d2-coral p-1"
                                  title="Hapus budget kategori"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </div>

                            <div className="h-3 w-full rounded-full border-2 border-d2-dark bg-white overflow-hidden">
                              <div
                                style={{ width: `${Math.min(100, pct)}%` }}
                                className={`h-full ${
                                  pct >= 100
                                    ? "bg-d2-coral"
                                    : pct >= 80
                                    ? "bg-d2-butter"
                                    : "bg-d2-mint"
                                }`}
                              />
                            </div>

                            <div className="flex items-center justify-between text-[11px] font-extrabold">
                              <span className="text-d2-muted">
                                {rem >= 0
                                  ? `Sisa: ${formatIDR(rem)}`
                                  : `Melebihi: ${formatIDR(Math.abs(rem))}`}
                              </span>
                              {pct >= 80 && (
                                <span className="inline-flex items-center gap-1 text-d2-coral-dark font-black">
                                  <AlertTriangle size={12} />
                                  {pct >= 100
                                    ? "Melebihi Limit"
                                    : "Hampir Penuh"}
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </NeoCard>
              </div>

              {/* Right Column: Form + History */}
              <div className="lg:col-span-5 space-y-6">
                <NeoCard className="bg-d2-butter p-6">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-d2-dark bg-white mb-3 shadow-neo-sm">
                    <Plus size={20} />
                  </div>
                  <h2 className="font-display text-xl font-black text-d2-dark">
                    Pasang / Update Budget
                  </h2>
                  <p className="mt-1 text-xs font-bold text-d2-dark/80">
                    Atur limit pengeluaran bulanan atau kategori spesifik untuk{" "}
                    <strong>
                      {format(parseISO(`${selectedMonth}-01`), "MMMM yyyy")}
                    </strong>
                    .
                  </p>

                  <form id="budget-form" onSubmit={handleSaveBudget} className="mt-5 space-y-4">
                    <div>
                      <label className="block text-xs font-black uppercase tracking-wider text-d2-dark mb-1.5">
                        Cakupan Budget
                      </label>
                      <select
                        value={selectedCategoryId}
                        onChange={(e) => setSelectedCategoryId(e.target.value)}
                        className="w-full rounded-2xl border-2 border-d2-dark bg-white px-3.5 py-3 text-sm font-extrabold text-d2-dark focus:outline-none"
                      >
                        <option value="overall">
                          🌟 Budget Bulanan Gabungan (Overall)
                        </option>
                        {expenseCategories.map((c) => (
                          <option key={c.id} value={c.id}>
                            Kategori: {c.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-black uppercase tracking-wider text-d2-dark mb-1.5">
                        Batas Nominal (IDR)
                      </label>
                      <div className="flex items-center rounded-2xl border-2 border-d2-dark bg-white px-4 py-3 shadow-neo-sm">
                        <span className="font-display text-base font-black text-d2-dark mr-2">
                          Rp
                        </span>
                        <input
                          type="text"
                          inputMode="numeric"
                          placeholder="5.000.000"
                          value={amountDisplay}
                          onChange={(e) => {
                            const num = parseIDRInput(e.target.value);
                            setAmountDisplay(
                              num > 0 ? formatIDRInputDisplay(num) : ""
                            );
                          }}
                          className="w-full bg-transparent font-display text-lg font-black text-d2-dark focus:outline-none"
                        />
                      </div>

                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {[1_000_000, 2_500_000, 5_000_000, 10_000_000].map(
                          (preset) => (
                            <button
                              key={preset}
                              type="button"
                              onClick={() =>
                                setAmountDisplay(formatIDRInputDisplay(preset))
                              }
                              className="rounded-xl border-2 border-d2-dark bg-white px-2.5 py-1 text-xs font-black text-d2-dark hover:bg-d2-mint"
                            >
                              {formatIDR(preset)}
                            </button>
                          )
                        )}
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full rounded-2xl border-[2.5px] border-d2-dark bg-d2-dark py-3.5 px-5 font-display text-sm font-black text-white shadow-neo-sm transition hover:-translate-y-0.5 disabled:opacity-50"
                    >
                      {isSubmitting
                        ? "Menyimpan Budget..."
                        : "Simpan Target Budget"}
                    </button>
                  </form>
                </NeoCard>

                <NeoCard className="p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <History size={18} className="text-d2-coral" />
                    <h3 className="font-display text-lg font-black text-d2-dark">
                      Riwayat Budget Bulanan
                    </h3>
                  </div>

                  {monthlyHistory.length === 0 ? (
                    <p className="text-xs font-bold text-d2-muted">
                      Riwayat performa budget bulanan kalian akan tampil di sini.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {monthlyHistory.map((item) => (
                        <button
                          key={item.budget.id}
                          type="button"
                          onClick={() =>
                            setSelectedMonth(item.budget.month_year)
                          }
                          className="w-full text-left rounded-2xl border-2 border-d2-dark bg-d2-cream p-3.5 transition hover:bg-d2-butter"
                        >
                          <div className="flex items-center justify-between text-xs font-black text-d2-dark">
                            <span>
                              {format(
                                parseISO(`${item.budget.month_year}-01`),
                                "MMMM yyyy"
                              )}
                            </span>
                            <span
                              className={
                                item.pct >= 100
                                  ? "text-d2-coral-dark"
                                  : "text-d2-dark"
                              }
                            >
                              {item.pct}% terpakai
                            </span>
                          </div>
                          <p className="mt-1 text-xs font-bold text-d2-muted">
                            Terpakai {formatIDR(item.spent)} /{" "}
                            {formatIDR(item.budget.amount_limit)}
                          </p>
                        </button>
                      ))}
                    </div>
                  )}
                </NeoCard>
              </div>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}

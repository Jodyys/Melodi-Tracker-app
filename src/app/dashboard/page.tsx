"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { format, parseISO } from "date-fns";
import { Plus } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import {
  CapyAiSummaryCard,
  CoralPageHeader,
  NeoCard,
  NeoSegmentedTabs,
  PeriodFilterMode,
  SummaryKpiGrid,
} from "@/components/ui/NeoDesignSystem";
import { PdfExportPreviewModal } from "@/components/ui/PdfExportPreviewModal";
import { DeleteConfirmationModal } from "@/components/ui/DeleteConfirmationModal";
import { DashboardOnboardingCard } from "@/components/dashboard/DashboardOnboardingCard";
import { DashboardPartnerCompare } from "@/components/dashboard/DashboardPartnerCompare";
import { DashboardCashflowSection } from "@/components/dashboard/DashboardCashflowSection";
import { DashboardBudgetWidget } from "@/components/dashboard/DashboardBudgetWidget";
import { DashboardSavingsWidget } from "@/components/dashboard/DashboardSavingsWidget";
import { DashboardRecentTransactions } from "@/components/dashboard/DashboardRecentTransactions";
import { TodayExpenseMiniWidget } from "@/components/dashboard/TodayExpenseMiniWidget";
import { WalletBalancesCard } from "@/components/dashboard/WalletBalancesCard";
import { CapyCompanionCard } from "@/components/ui/CapyCompanionCard";
import { useCoupleWorkspace } from "@/hooks/useCoupleWorkspace";
import { useLanguage } from "@/hooks/useLanguage";
import {
  buildDailyMonthSeries,
  calculateCategoryBreakdown,
  calculateCombinedTotals,
  calculatePartnerBreakdown,
  filterTransactionsByMonth,
} from "@/utils/analytics";
import { formatCompactIDR, formatIDR } from "@/utils/currency";

export default function DashboardPage() {
  const {
    profile,
    couple,
    members,
    categories,
    transactions,
    budgets,
    savingsGoals,
    selectedMonth,
    setSelectedMonth,
    isPrivacyMode,
    togglePrivacyMode,
    removeTransaction,
    reactToTransaction,
  } = useCoupleWorkspace();

  const { language, t } = useLanguage();
  const [periodMode, setPeriodMode] = useState<PeriodFilterMode>("month");
  const [activeViewTab, setActiveViewTab] = useState<"cashflow" | "partners">(
    "cashflow"
  );
  const [isPdfPreviewOpen, setIsPdfPreviewOpen] = useState(false);
  const [txToDelete, setTxToDelete] = useState<(typeof transactions)[0] | null>(null);
  const [isDeletingTx, setIsDeletingTx] = useState(false);

  const maskIDR = (amount: number) =>
    isPrivacyMode ? "Rp •••••••" : formatIDR(amount);

  const maskCompactIDR = (amount: number) =>
    isPrivacyMode ? "Rp •••" : formatCompactIDR(amount);

  const handleDeleteTransaction = (id: string) => {
    const found = transactions.find((tx) => tx.id === id);
    if (found) {
      setTxToDelete(found);
    }
  };

  const handleConfirmDeleteTransaction = async () => {
    if (!txToDelete) return;
    setIsDeletingTx(true);
    try {
      await removeTransaction(txToDelete.id);
      setTxToDelete(null);
    } catch (err) {
      console.error("Delete transaction error:", err);
    } finally {
      setIsDeletingTx(false);
    }
  };

  const monthTransactions = useMemo(() => {
    if (periodMode === "all") return transactions;
    const [selYear, selMonthNum] = selectedMonth.split("-").map(Number);
    if (periodMode === "year") {
      return transactions.filter((tx) =>
        tx.occurred_on.startsWith(`${selYear}-`)
      );
    }
    if (periodMode === "quarter") {
      const targetQuarter = Math.floor((selMonthNum - 1) / 3);
      return transactions.filter((tx) => {
        const [y, m] = tx.occurred_on.split("-").map(Number);
        return y === selYear && Math.floor((m - 1) / 3) === targetQuarter;
      });
    }
    return filterTransactionsByMonth(transactions, selectedMonth);
  }, [transactions, selectedMonth, periodMode]);

  const combined = useMemo(
    () => calculateCombinedTotals(monthTransactions),
    [monthTransactions]
  );

  const partnerBreakdowns = useMemo(
    () => calculatePartnerBreakdown(monthTransactions, members),
    [monthTransactions, members]
  );

  const expenseCategories = useMemo(
    () => calculateCategoryBreakdown(monthTransactions, categories, "expense"),
    [monthTransactions, categories]
  );

  const dailyChartData = useMemo(
    () => buildDailyMonthSeries(monthTransactions, selectedMonth),
    [monthTransactions, selectedMonth]
  );

  const overallBudget = useMemo(
    () =>
      budgets.find(
        (b) => b.month_year === selectedMonth && b.category_id === null
      ) || null,
    [budgets, selectedMonth]
  );

  const budgetProgressPercent = useMemo(() => {
    if (!overallBudget || overallBudget.amount_limit <= 0) return 0;
    return Math.round(
      (combined.totalExpenses / overallBudget.amount_limit) * 100
    );
  }, [overallBudget, combined.totalExpenses]);

  // Capy & Bara dynamic motivational message
  const capyInsightData = useMemo(() => {
    const daysInCurrentMonth = new Date(
      new Date().getFullYear(),
      new Date().getMonth() + 1,
      0
    ).getDate();
    const todayDate = new Date().getDate();
    const daysRemaining = Math.max(1, daysInCurrentMonth - todayDate);

    let insightMessage =
      language === "en"
        ? "✨ Capy & Bara are ready to accompany your financial journey!"
        : "✨ Capy & Bara siap menemani perjalanan finansial kalian!";
    let safeDailySpend = 0;

    if (overallBudget && overallBudget.amount_limit > 0) {
      const remainingBudget = Math.max(
        0,
        overallBudget.amount_limit - combined.totalExpenses
      );
      safeDailySpend = Math.round(remainingBudget / daysRemaining);

      if (budgetProgressPercent >= 100) {
        insightMessage =
          language === "en"
            ? `🚨 Oops! Monthly budget exceeded by ${formatIDR(
                combined.totalExpenses - overallBudget.amount_limit
              )}. Time to tighten jajan mode together!`
            : `🚨 Waduh! Budget bulan ini over limit sebesar ${formatIDR(
                combined.totalExpenses - overallBudget.amount_limit
              )}. Yuk rem jajan bareng-bareng!`;
      } else if (budgetProgressPercent >= 80) {
        insightMessage =
          language === "en"
            ? `⚠️ Budget is at ${budgetProgressPercent}%. Safe daily spending limit: ${formatIDR(
                safeDailySpend
              )}/day for the next ${daysRemaining} days.`
            : `⚠️ Budget sudah terpakai ${budgetProgressPercent}%. Kuota jajan aman tersisa ${formatIDR(
                safeDailySpend
              )}/hari untuk ${daysRemaining} hari ke depan.`;
      } else {
        insightMessage =
          language === "en"
            ? `🎉 Finance is very healthy! Safe daily budget: ${formatIDR(
                safeDailySpend
              )}/day for the next ${daysRemaining} days.`
            : `🎉 Keuangan kalian sangat sehat! Kuota jajan aman: ${formatIDR(
                safeDailySpend
              )}/hari untuk ${daysRemaining} hari ke depan.`;
      }
    } else if (combined.totalExpenses > 0) {
      insightMessage =
        language === "en"
          ? `💡 You have recorded ${monthTransactions.length} transactions. Set a monthly budget so Capy can calculate daily spending limits!`
          : `💡 Kalian sudah mencatat ${monthTransactions.length} transaksi. Pasang target budget agar Capy bisa hitung jatah jajan harian!`;
    }

    const avgExpense =
      monthTransactions.length > 0
        ? Math.round(combined.totalExpenses / monthTransactions.length)
        : 0;

    return {
      insightMessage,
      safeDailySpend,
      avgExpense,
      daysRemaining,
    };
  }, [
    overallBudget,
    combined.totalExpenses,
    budgetProgressPercent,
    monthTransactions.length,
    language,
  ]);

  const pdfReportData = useMemo(
    () => ({
      title: "Melodi Financial Report",
      coupleName: couple?.name || "Ruang Cuan Pasangan",
      periodLabel:
        periodMode === "all"
          ? "Semua Periode"
          : format(parseISO(`${selectedMonth}-01`), "MMMM yyyy"),
      fileName: `Melodi-dashboard-${selectedMonth}`,
      totalIncome: combined.totalIncome,
      totalExpense: combined.totalExpenses,
      netCashFlow: combined.netCashFlow,
      partnerBreakdowns,
      transactions: monthTransactions,
      categories,
      members,
    }),
    [
      couple?.name,
      periodMode,
      selectedMonth,
      combined.totalIncome,
      combined.totalExpenses,
      combined.netCashFlow,
      partnerBreakdowns,
      monthTransactions,
      categories,
      members,
    ]
  );

  return (
    <AppShell>
      <div className="space-y-6">
        {/* CORAL HERO HEADER */}
        <CoralPageHeader
          title={couple ? couple.name : (language === "en" ? "Finance Dashboard" : "Dashboard Cuan")}
          subtitle={
            language === "en"
              ? "Couple financial insights from Capy & Bara"
              : "Insight keuangan pasanganmu dari Capy & Bara"
          }
          monthYear={selectedMonth}
          onMonthChange={setSelectedMonth}
          periodMode={periodMode}
          onPeriodModeChange={setPeriodMode}
          onExport={() => setIsPdfPreviewOpen(true)}
        />

        <PdfExportPreviewModal
          isOpen={isPdfPreviewOpen}
          onClose={() => setIsPdfPreviewOpen(false)}
          reportData={pdfReportData}
        />

        <DeleteConfirmationModal
          isOpen={Boolean(txToDelete)}
          title={language === "en" ? "Delete Transaction?" : "Hapus Transaksi?"}
          description={
            language === "en"
              ? "Are you sure you want to delete this transaction from couple finances? This action cannot be undone."
              : "Apakah kamu yakin ingin menghapus transaksi ini dari catatan keuangan berdua? Data yang dihapus tidak bisa dikembalikan."
          }
          itemDetails={
            txToDelete
              ? {
                  label: txToDelete.description || "Transaksi Tanpa Keterangan",
                  amount: `${txToDelete.type === "income" ? "+" : "-"}${formatIDR(
                    txToDelete.amount
                  )}`,
                  payer:
                    txToDelete.payer_profile?.full_name ||
                    members.find((m) => m.user_id === txToDelete.paid_by)?.profile
                      ?.full_name ||
                    undefined,
                }
              : undefined
          }
          confirmLabel={language === "en" ? "Yes, Delete" : "Ya, Hapus"}
          cancelLabel={language === "en" ? "Cancel" : "Batal"}
          isDeleting={isDeletingTx}
          onConfirm={handleConfirmDeleteTransaction}
          onCancel={() => setTxToDelete(null)}
        />

        {/* ONBOARDING CARD IF NO COUPLE */}
        {!couple ? (
          <DashboardOnboardingCard
            hasCouple={false}
            members={members}
            language={language}
          />
        ) : (
          <>
            <DashboardOnboardingCard
              hasCouple={true}
              members={members}
              language={language}
            />

            {/* SEGMENTED TABS: CASHFLOW VS PARTNERS */}
            <NeoSegmentedTabs
              options={[
                { id: "cashflow", label: language === "en" ? "Cash Flow" : "Arus Kas", emoji: "💵" },
                {
                  id: "partners",
                  label: language === "en" ? "Wealth & Partner Shares" : "Kekayaan & Porsi Partner",
                  emoji: "🪙",
                },
              ]}
              activeId={activeViewTab}
              onChange={setActiveViewTab}
            />

            {/* TODAY'S EXPENSE MINI CAPY WIDGET */}
            <TodayExpenseMiniWidget
              transactions={transactions}
              safeDailySpend={capyInsightData.safeDailySpend}
              monthExpenseFormatted={maskIDR(combined.totalExpenses)}
              monthNetFormatted={maskIDR(combined.netCashFlow)}
              maskIDR={maskIDR}
              language={language}
            />

            {/* 3-COLUMN NEOBRUTALIST KPI GRID */}
            <SummaryKpiGrid
              incomeFormatted={maskIDR(combined.totalIncome)}
              expenseFormatted={maskIDR(combined.totalExpenses)}
              netFormatted={maskIDR(combined.netCashFlow)}
              isPrivacyMode={isPrivacyMode}
              onTogglePrivacy={togglePrivacyMode}
              partnerSplits={partnerBreakdowns.map((p) => ({
                userId: p.userId,
                name:
                  p.userId === profile?.id
                    ? `${p.fullName.split(" ")[0]} (Kamu)`
                    : p.fullName.split(" ")[0],
                incomeFormatted: maskIDR(p.incomePaid),
                expenseFormatted: maskIDR(p.expensePaid),
                netFormatted: maskIDR(p.netCashFlow),
              }))}
            />

            {/* CAPY & BARA AI SUMMARY CARD */}
            <CapyAiSummaryCard
              title="Capy & Bara AI Summary"
              message={capyInsightData.insightMessage}
              mascotPose={
                monthTransactions.length === 0
                  ? "sleep"
                  : overallBudget && budgetProgressPercent >= 100
                  ? "guard"
                  : overallBudget && budgetProgressPercent >= 80
                  ? "bread"
                  : combined.savingsRatePercent >= 35
                  ? "onsen"
                  : "couple"
              }
            />

            {/* INTERACTIVE ANIMATED CAPY COMPANION */}
            <CapyCompanionCard initialVariant="scooter" />

            {/* SALDO PER DOMPET & TRANSFER ANTAR DOMPET */}
            <WalletBalancesCard
              transactions={transactions}
              maskIDR={maskIDR}
            />

            {/* STATISTIK SUMMARY CARD */}
            <NeoCard className="p-4 sm:p-6">
              <div className="flex items-center justify-between gap-2 mb-4">
                <h2 className="font-display text-lg sm:text-xl font-black text-d2-dark">
                  {t.statistik}
                </h2>
                <Link
                  href="/transactions/new"
                  className="inline-flex items-center gap-1.5 rounded-full border-2 border-d2-dark bg-d2-butter px-3 sm:px-3.5 py-1.5 text-xs font-black text-d2-dark shadow-neo-sm transition hover:-translate-y-0.5 shrink-0"
                >
                  <Plus size={14} strokeWidth={2.8} />
                  <span>{language === "en" ? "Quick Log" : "Catat Kilat"}</span>
                </Link>
              </div>
              <div className="space-y-3 text-xs sm:text-base">
                <div className="flex items-center justify-between gap-2 border-b border-d2-dark/10 pb-2.5 sm:pb-3">
                  <span className="font-bold text-d2-muted">{t.totalTransaksi}</span>
                  <span className="font-display text-base sm:text-lg font-black text-d2-dark shrink-0">
                    {monthTransactions.length}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 border-b border-d2-dark/10 pb-2.5 sm:pb-3">
                  <span className="font-bold text-d2-muted">{t.rataPengeluaran}</span>
                  <span className="font-display text-base sm:text-lg font-black text-d2-dark shrink-0">
                    {maskIDR(capyInsightData.avgExpense)}
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-d2-muted">
                    🍵 {t.batasJajanHarian} ({capyInsightData.daysRemaining}{" "}
                    {language === "en" ? "days left" : "hari sisa"})
                  </span>
                  <span className="font-display text-base sm:text-lg font-black text-d2-dark shrink-0">
                    {capyInsightData.safeDailySpend > 0
                      ? `${maskIDR(capyInsightData.safeDailySpend)}/${language === "en" ? "day" : "hari"}`
                      : t.aturBudget}
                  </span>
                </div>
              </div>
            </NeoCard>

            {/* PARTNER BREAKDOWN COMPONENT */}
            <DashboardPartnerCompare
              partnerBreakdowns={partnerBreakdowns}
              totalIncome={combined.totalIncome}
              totalExpenses={combined.totalExpenses}
              currentUserId={profile?.id}
              isActiveTab={activeViewTab === "partners"}
              maskIDR={maskIDR}
              maskCompactIDR={maskCompactIDR}
              transactions={monthTransactions}
              members={members}
              language={language}
            />

            {/* CASH FLOW AREA CHART & EXPENSE CATEGORIES */}
            <DashboardCashflowSection
              selectedMonth={selectedMonth}
              dailyChartData={dailyChartData}
              expenseCategories={expenseCategories}
              maskIDR={maskIDR}
              language={language}
            />

            {/* BUDGET PROGRESS & SAVINGS GOALS */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-6">
                <DashboardBudgetWidget
                  overallBudget={overallBudget}
                  selectedMonth={selectedMonth}
                  totalExpenses={combined.totalExpenses}
                  budgetProgressPercent={budgetProgressPercent}
                  maskIDR={maskIDR}
                  language={language}
                />
              </div>
              <div className="lg:col-span-6">
                <DashboardSavingsWidget
                  savingsGoals={savingsGoals}
                  maskIDR={maskIDR}
                  language={language}
                />
              </div>
            </div>

            {/* RECENT TRANSACTIONS COMPONENT */}
            <DashboardRecentTransactions
              transactions={transactions}
              members={members}
              categories={categories}
              currentUserId={profile?.id}
              maskIDR={maskIDR}
              onDeleteTransaction={handleDeleteTransaction}
              onReactTransaction={reactToTransaction}
              language={language}
            />
          </>
        )}
      </div>
    </AppShell>
  );
}

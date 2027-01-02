"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { addMonths, format, parseISO, subMonths } from "date-fns";
import { ChevronLeft, ChevronRight, Download, Plus } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import {
  CapyAiSummaryCard,
  CoralPageHeader,
  NeoCard,
  NeoSegmentedTabs,
  PeriodFilterMode,
  SummaryKpiGrid,
} from "@/components/ui/NeoDesignSystem";
import dynamic from "next/dynamic";
import { DeleteConfirmationModal } from "@/components/ui/DeleteConfirmationModal";

const PdfExportPreviewModal = dynamic(
  () =>
    import("@/components/ui/PdfExportPreviewModal").then(
      (m) => m.PdfExportPreviewModal
    ),
  { ssr: false }
);
import { DashboardOnboardingCard } from "@/components/dashboard/DashboardOnboardingCard";
import { DashboardPartnerCompare } from "@/components/dashboard/DashboardPartnerCompare";
import { DashboardCashflowSection } from "@/components/dashboard/DashboardCashflowSection";
import { DashboardBudgetWidget } from "@/components/dashboard/DashboardBudgetWidget";
import { DashboardSavingsWidget } from "@/components/dashboard/DashboardSavingsWidget";
import { DashboardRecentTransactions } from "@/components/dashboard/DashboardRecentTransactions";
import { TodayExpenseMiniWidget } from "@/components/dashboard/TodayExpenseMiniWidget";
import { CresoHeroWalletCard } from "@/components/dashboard/CresoHeroWalletCard";
import { JoyDashboardHero } from "@/components/dashboard/JoyDashboardHero";
import { JoySmartInsightCard } from "@/components/dashboard/JoySmartInsightCard";
import { useCoupleWorkspace } from "@/hooks/useCoupleWorkspace";
import { useDesignTheme } from "@/hooks/useDesignTheme";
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
  const { isCreso, isJoy } = useDesignTheme();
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

  const sharedTransactions = useMemo(
    () => transactions.filter((tx) => tx.scope !== "personal" || tx.created_by === profile?.id),
    [transactions, profile?.id]
  );

  const monthTransactions = useMemo(() => {
    if (periodMode === "all") return sharedTransactions;
    const [selYear, selMonthNum] = selectedMonth.split("-").map(Number);
    if (periodMode === "year") {
      return sharedTransactions.filter((tx) =>
        tx.occurred_on.startsWith(`${selYear}-`)
      );
    }
    if (periodMode === "quarter") {
      const targetQuarter = Math.floor((selMonthNum - 1) / 3);
      return sharedTransactions.filter((tx) => {
        const [y, m] = tx.occurred_on.split("-").map(Number);
        return y === selYear && Math.floor((m - 1) / 3) === targetQuarter;
      });
    }
    return filterTransactionsByMonth(sharedTransactions, selectedMonth);
  }, [sharedTransactions, selectedMonth, periodMode]);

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
      title: "Couple Tracker Financial Report",
      coupleName: couple?.name || "Ruang Cuan Pasangan",
      periodLabel:
        periodMode === "all"
          ? "Semua Periode"
          : format(parseISO(`${selectedMonth}-01`), "MMMM yyyy"),
      fileName: `Couple-Tracker-dashboard-${selectedMonth}`,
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
        {/* HEADER: Joy Profile Greeting vs Neo Month Bar vs Classic Coral Hero Header */}
        {isJoy ? (
          <div className="flex items-center justify-between gap-3 pt-1">
            <Link href="/settings" className="flex items-center gap-3 min-w-0">
              <div className="h-11 w-11 shrink-0 rounded-full overflow-hidden border border-[#ECE8E4] bg-white shadow-xs">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={
                    profile?.avatar_emoji?.startsWith("data:image/") ||
                    profile?.avatar_emoji?.startsWith("https://")
                      ? profile.avatar_emoji
                      : "/mascots/capy-heart-logo.png?v=4"
                  }
                  alt={profile?.full_name || "Profil"}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#5C5463]">
                  {(() => {
                    const hr = new Date().getHours();
                    if (language === "en") {
                      if (hr >= 5 && hr < 12) return "Good Morning,";
                      if (hr >= 12 && hr < 17) return "Good Afternoon,";
                      return "Good Evening,";
                    }
                    if (hr >= 5 && hr < 11) return "Selamat Pagi,";
                    if (hr >= 11 && hr < 15) return "Selamat Siang,";
                    if (hr >= 15 && hr < 18) return "Selamat Sore,";
                    return "Selamat Malam,";
                  })()}
                </p>
                <h1 className="font-display text-lg font-black text-[#29222E] truncate leading-tight">
                  {profile?.full_name?.split(" ")[0] || "Kamu"}!
                </h1>
              </div>
            </Link>
            <Link
              href="/transactions"
              className="rounded-full bg-white border border-[#ECE8E4] px-3.5 py-2 text-xs font-extrabold text-[#29222E] shadow-xs hover:bg-[#F7F5F2] transition shrink-0"
            >
              Riwayat ›
            </Link>
          </div>
        ) : isCreso ? (
          <div className="flex items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-1.5 rounded-full border-[1.5px] border-[#0B0B0D]/15 bg-white px-2 py-1 shadow-sm">
              <button
                type="button"
                onClick={() =>
                  setSelectedMonth(
                    format(subMonths(parseISO(`${selectedMonth}-01`), 1), "yyyy-MM")
                  )
                }
                aria-label="Bulan sebelumnya"
                className="flex h-8 w-8 items-center justify-center rounded-full text-[#0B0B0D] hover:bg-[#F3F4F6] transition"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="font-display text-xs sm:text-sm font-black text-[#0B0B0D] px-1">
                {format(parseISO(`${selectedMonth}-01`), "MMMM yyyy")}
              </span>
              <button
                type="button"
                onClick={() =>
                  setSelectedMonth(
                    format(addMonths(parseISO(`${selectedMonth}-01`), 1), "yyyy-MM")
                  )
                }
                aria-label="Bulan berikutnya"
                className="flex h-8 w-8 items-center justify-center rounded-full text-[#0B0B0D] hover:bg-[#F3F4F6] transition"
              >
                <ChevronRight size={16} />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setIsPdfPreviewOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#0B0B0D] bg-white px-3.5 py-2 text-xs font-extrabold text-[#0B0B0D] hover:bg-[#CDFF00] transition"
            >
              <Download size={14} />
              <span>PDF</span>
            </button>
          </div>
        ) : (
          <CoralPageHeader
            mascotKind="home"
            title={profile?.full_name ? `Hai, ${profile.full_name.split(" ")[0]} 👋` : "Hai, selamat datang 👋"}
            subtitle={
              language === "en"
                ? "Couple financial insights from Capy & Bara"
                : "Keuangan kalian hari ini"
            }
            monthYear={selectedMonth}
            onMonthChange={setSelectedMonth}
            periodMode={periodMode}
            onPeriodModeChange={setPeriodMode}
            onExport={() => setIsPdfPreviewOpen(true)}
          />
        )}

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
            {isJoy ? (
              (() => {
                const myStats =
                  partnerBreakdowns.find((p) => p.userId === profile?.id) ||
                  partnerBreakdowns[0];
                const uniqueDays = new Set(
                  monthTransactions.map((tx) => tx.occurred_on?.slice(0, 10)).filter(Boolean)
                ).size;
                return (
                  <div className="space-y-4">
                    <JoyDashboardHero
                      userName={profile?.full_name?.split(" ")[0] || "Kamu"}
                      personalNetFormatted={maskIDR(
                        myStats ? myStats.netCashFlow : combined.netCashFlow
                      )}
                      personalExpenseFormatted={maskIDR(
                        myStats ? myStats.expensePaid : combined.totalExpenses
                      )}
                      streakDays={Math.max(1, uniqueDays)}
                      isPrivacyMode={isPrivacyMode}
                      onTogglePrivacy={togglePrivacyMode}
                      language={language}
                    />
                    <JoySmartInsightCard
                      transactions={transactions}
                      members={members}
                      maskIDR={maskIDR}
                      language={language}
                    />
                  </div>
                );
              })()
            ) : isCreso ? (
              (() => {
                const myStats =
                  partnerBreakdowns.find((p) => p.userId === profile?.id) ||
                  partnerBreakdowns[0];
                return (
                  <CresoHeroWalletCard
                    userName={profile?.full_name || "Melodi User"}
                    coupleName={couple.name}
                    personalNetFormatted={maskIDR(
                      myStats ? myStats.netCashFlow : combined.netCashFlow
                    )}
                    personalIncomeFormatted={maskIDR(
                      myStats ? myStats.incomePaid : combined.totalIncome
                    )}
                    personalExpenseFormatted={maskIDR(
                      myStats ? myStats.expensePaid : combined.totalExpenses
                    )}
                    isPrivacyMode={isPrivacyMode}
                    onTogglePrivacy={togglePrivacyMode}
                    language={language}
                  />
                );
              })()
            ) : (
              <div className="grid gap-3 lg:grid-cols-2">
                {partnerBreakdowns.map((partner) => (
                  <section key={partner.userId} className="rounded-3xl border-[2.5px] border-d2-dark bg-white p-4 shadow-neo-sm sm:p-5">
                    <h2 className="mb-3 font-display text-lg font-black">{partner.fullName}</h2>
                    <div className="rounded-2xl border-2 border-d2-dark bg-d2-tosca p-3">
                      <div className="text-xs font-black uppercase tracking-wide">Sisa Saldo</div>
                      <div className="mt-1 font-display text-2xl font-black tabular-nums">{maskIDR(partner.netCashFlow)}</div>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-3">
                      <div className="rounded-2xl border-2 border-d2-dark bg-d2-mint p-3">
                        <div className="text-xs font-black">Pemasukan</div>
                        <div className="mt-1 font-display text-sm font-black tabular-nums sm:text-lg">{maskIDR(partner.incomePaid)}</div>
                      </div>
                      <div className="rounded-2xl border-2 border-d2-dark bg-d2-coral-light p-3">
                        <div className="text-xs font-black">Pengeluaran</div>
                        <div className="mt-1 font-display text-sm font-black tabular-nums sm:text-lg">{maskIDR(partner.expensePaid)}</div>
                      </div>
                    </div>
                  </section>
                ))}
              </div>
            )}

            <TodayExpenseMiniWidget
              profile={profile}
              transactions={transactions.filter((tx) => tx.paid_by === profile?.id)}
              safeDailySpend={capyInsightData.safeDailySpend}
              monthExpenseFormatted={maskIDR(combined.totalExpenses)}
              monthNetFormatted={maskIDR(combined.netCashFlow)}
              maskIDR={maskIDR}
              language={language}
            />

            <DashboardRecentTransactions
              compact
              transactions={sharedTransactions}
              members={members}
              categories={categories}
              currentUserId={profile?.id}
              maskIDR={maskIDR}
              onDeleteTransaction={handleDeleteTransaction}
              onReactTransaction={reactToTransaction}
              language={language}
            />

            <details className="rounded-2xl border-2 border-d2-dark bg-white p-4 shadow-neo-sm">
              <summary className="cursor-pointer font-display text-base font-black">Analisis &amp; fitur lainnya</summary>
              <div className="mt-4 space-y-5">
            {/* SEGMENTED TABS: CASHFLOW VS PARTNERS */}
            <NeoSegmentedTabs
              options={[
                { id: "cashflow", label: language === "en" ? "Cash Flow" : "Arus Kas", emoji: "💵" },
                {
                  id: "partners",
                  label: language === "en" ? "Partner shares" : "Porsi pasangan",
                  emoji: "🪙",
                },
              ]}
              activeId={activeViewTab}
              onChange={setActiveViewTab}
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

              </div>
            </details>

          </>
        )}
      </div>
    </AppShell>
  );
}

"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { format, parseISO } from "date-fns";
import {
  Flame,
  HeartHandshake,
  PiggyBank,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AppShell } from "@/components/layout/AppShell";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { PartnerAvatar } from "@/components/ui/BrandLogo";
import {
  CapyAiSummaryCard,
  CoralPageHeader,
  NeoCard,
  NeoSegmentedTabs,
  PeriodFilterMode,
  SummaryKpiGrid,
} from "@/components/ui/NeoDesignSystem";
import { PdfExportPreviewModal } from "@/components/ui/PdfExportPreviewModal";
import { useCoupleWorkspace } from "@/hooks/useCoupleWorkspace";
import { useLanguage } from "@/hooks/useLanguage";
import {
  buildSixMonthTrendSeries,
  calculateCategoryBreakdown,
  calculateCombinedTotals,
  calculatePartnerBreakdown,
  filterTransactionsByMonth,
} from "@/utils/analytics";
import { formatCompactIDR, formatIDR } from "@/utils/currency";
import { cn } from "@/utils/cn";

export default function StatisticsPage() {
  const {
    profile,
    couple,
    members,
    categories,
    transactions,
    savingsGoals,
    selectedMonth,
    setSelectedMonth,
    isPrivacyMode,
    togglePrivacyMode,
  } = useCoupleWorkspace();

  const { language, t } = useLanguage();
  const [isMounted, setIsMounted] = useState(false);
  const [periodMode, setPeriodMode] = useState<PeriodFilterMode>("month");
  const [activeTab, setActiveTab] = useState<"cashflow" | "wealth">("cashflow");
  const [scopeFilter, setScopeFilter] = useState<"all" | "shared" | "personal">("all");

  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  const maskIDR = (amount: number) =>
    isPrivacyMode ? "Rp •••••••" : formatIDR(amount);
  const maskCompact = (amount: number) =>
    isPrivacyMode ? "Rp •••" : formatCompactIDR(amount);

  const scopedTransactions = useMemo(() => {
    if (scopeFilter === "all") return transactions;
    return transactions.filter((t) => (t.scope || "shared") === scopeFilter);
  }, [transactions, scopeFilter]);

  const filteredTransactions = useMemo(() => {
    if (periodMode === "all") return scopedTransactions;
    const [selYear, selMonthNum] = selectedMonth.split("-").map(Number);
    if (periodMode === "year") {
      return scopedTransactions.filter((tx) =>
        tx.occurred_on.startsWith(`${selYear}-`)
      );
    }
    if (periodMode === "quarter") {
      const targetQuarter = Math.floor((selMonthNum - 1) / 3);
      return scopedTransactions.filter((tx) => {
        const [y, m] = tx.occurred_on.split("-").map(Number);
        return y === selYear && Math.floor((m - 1) / 3) === targetQuarter;
      });
    }
    return filterTransactionsByMonth(scopedTransactions, selectedMonth);
  }, [scopedTransactions, selectedMonth, periodMode]);

  const periodTotals = useMemo(
    () => calculateCombinedTotals(filteredTransactions),
    [filteredTransactions]
  );

  const allTimeTotals = useMemo(
    () => calculateCombinedTotals(scopedTransactions),
    [scopedTransactions]
  );

  const totalGoalSaved = useMemo(
    () =>
      savingsGoals.reduce(
        (sum, g) => sum + Math.round(Number(g.current_amount) || 0),
        0
      ),
    [savingsGoals]
  );

  const expenseBreakdown = useMemo(
    () =>
      calculateCategoryBreakdown(filteredTransactions, categories, "expense"),
    [filteredTransactions, categories]
  );

  const mostFrequentCategories = useMemo(() => {
    const allCats = [
      ...calculateCategoryBreakdown(filteredTransactions, categories, "expense"),
      ...calculateCategoryBreakdown(filteredTransactions, categories, "income"),
    ];
    return allCats.sort((a, b) => b.transactionCount - a.transactionCount);
  }, [filteredTransactions, categories]);

  const partnerComparison = useMemo(
    () => calculatePartnerBreakdown(filteredTransactions, members),
    [filteredTransactions, members]
  );

  const sixMonthSeries = useMemo(
    () => buildSixMonthTrendSeries(scopedTransactions, selectedMonth),
    [scopedTransactions, selectedMonth]
  );

  const partnerChartData = useMemo(
    () =>
      partnerComparison.map((p) => ({
        name: p.fullName.split(" ")[0],
        Pemasukan: p.incomePaid,
        Pengeluaran: p.expensePaid,
        Selisih: p.netCashFlow,
      })),
    [partnerComparison]
  );

  const expenseTxCount = useMemo(
    () => filteredTransactions.filter((t) => t.type === "expense").length,
    [filteredTransactions]
  );

  const averageExpense =
    expenseTxCount > 0
      ? Math.round(periodTotals.totalExpenses / expenseTxCount)
      : 0;

  const aiSummaryMessage = useMemo(() => {
    if (filteredTransactions.length === 0) {
      return "Belum ada transaksi atau target aktif untuk dompet/periode ini. Yuk mulai catat bareng pasanganmu! 💪";
    }
    const topCat = expenseBreakdown[0];
    if (periodTotals.netCashFlow < 0) {
      return `Pengeluaran periode ini lebih besar ${formatIDR(
        Math.abs(periodTotals.netCashFlow)
      )} dibanding pemasukan.${
        topCat ? ` Pos terbesar ada di ${topCat.name} (${topCat.percentage}%).` : ""
      } Yuk rem jajan bareng! 🚨`;
    }
    return `Arus kas kalian surplus ${formatIDR(
      periodTotals.netCashFlow
    )} (Rasio tabungan ${periodTotals.savingsRatePercent}%)!${
      topCat
        ? ` Kategori terpopuler: ${topCat.name} (${topCat.percentage}% dari pengeluaran).`
        : ""
    } Pertahankan kekompakan kalian! ✨`;
  }, [filteredTransactions.length, expenseBreakdown, periodTotals]);

  const [isPdfPreviewOpen, setIsPdfPreviewOpen] = useState(false);

  const pdfReportData = useMemo(
    () => ({
      title: "Report Bulanan Pasangan",
      coupleName: couple?.name || "Couple Workspace",
      periodLabel:
        periodMode === "all"
          ? "Semua Periode"
          : format(parseISO(`${selectedMonth}-01`), "MMMM yyyy"),
      fileName: `Couple-Tracker-report-${selectedMonth}`,
      totalIncome: periodTotals.totalIncome,
      totalExpense: periodTotals.totalExpenses,
      netCashFlow: periodTotals.netCashFlow,
      partnerBreakdowns: partnerComparison,
      transactions: filteredTransactions,
      categories,
      members,
    }),
    [
      couple?.name,
      periodMode,
      selectedMonth,
      periodTotals,
      partnerComparison,
      filteredTransactions,
      categories,
      members,
    ]
  );

  return (
    <AppShell>
      <div className="space-y-6">
        {/* CORAL HERO BANNER + FLOATING FILTER CARD */}
        <CoralPageHeader
          title={t.navReport}
          subtitle={language === "en" ? "Couple financial insights from Capy & Bara" : "Insight keuangan pasanganmu dari Capy & Bara"}
          backHref="/dashboard"
          backLabel={t.kembali}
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

        {!couple ? (
          <NeoCard className="p-8 text-center">
            <HeartHandshake size={32} className="mx-auto mb-3 text-d2-dark" />
            <h2 className="font-display text-xl font-black text-d2-dark">
              Hubungkan Ruang Pasangan untuk Melihat Report
            </h2>
            <p className="mt-1 text-xs font-bold text-d2-muted max-w-md mx-auto">
              Setelah couple workspace aktif, grafik analisis dan perbandingan
              pengeluaran pasangan akan tampil otomatis.
            </p>
            <Link
              href="/invite"
              className="mt-4 inline-flex items-center gap-2 rounded-2xl border-[2.5px] border-d2-dark bg-d2-butter px-5 py-2.5 text-xs font-black text-d2-dark shadow-neo-sm"
            >
              Sambungkan Pasangan Sekarang
            </Link>
          </NeoCard>
        ) : (
          <>
            {/* SEGMENTED PILL TABS */}
            <NeoSegmentedTabs
              options={[
                { id: "cashflow", label: "Arus Kas", emoji: "💵" },
                {
                  id: "wealth",
                  label: "Kekayaan & Portofolio Berdua",
                  emoji: "🪙",
                },
              ]}
              activeId={activeTab}
              onChange={setActiveTab}
            />

            {/* SCOPE FILTER (Bersama vs Pribadi) */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border-2 border-d2-dark bg-[#FFFDF7] p-2.5 sm:p-3 shadow-neo-sm">
              <div className="flex items-center gap-2">
                <span className="text-xs font-black uppercase tracking-wider text-d2-dark">
                  {language === "en" ? "Scope Filter:" : "Filter Cakupan:"}
                </span>
                <span className="text-[11px] font-bold text-d2-muted hidden sm:inline">
                  {scopeFilter === "all" && "(Semua Transaksi)"}
                  {scopeFilter === "shared" && "(Khusus Kas Bersama Berdua)"}
                  {scopeFilter === "personal" && "(Khusus Keuangan Pribadimu 🔒)"}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setScopeFilter("all")}
                  className={cn(
                    "rounded-xl border-2 border-d2-dark px-3 py-1 text-xs font-black transition active:translate-y-0.5",
                    scopeFilter === "all"
                      ? "bg-d2-dark text-white shadow-neo-sm"
                      : "bg-white text-d2-dark hover:bg-d2-cream"
                  )}
                >
                  🌐 Semua
                </button>
                <button
                  type="button"
                  onClick={() => setScopeFilter("shared")}
                  className={cn(
                    "rounded-xl border-2 border-d2-dark px-3 py-1 text-xs font-black transition active:translate-y-0.5",
                    scopeFilter === "shared"
                      ? "bg-d2-mint text-d2-dark shadow-neo-sm"
                      : "bg-white text-d2-dark hover:bg-d2-cream"
                  )}
                >
                  👥 Bersama
                </button>
                <button
                  type="button"
                  onClick={() => setScopeFilter("personal")}
                  className={cn(
                    "rounded-xl border-2 border-d2-dark px-3 py-1 text-xs font-black transition active:translate-y-0.5",
                    scopeFilter === "personal"
                      ? "bg-d2-lavender text-d2-dark shadow-neo-sm"
                      : "bg-white text-d2-dark hover:bg-d2-cream"
                  )}
                >
                  🔒 Pribadi Saya
                </button>
              </div>
            </div>

            {/* 3-COLUMN KPI ROW (Mint, Coral, Butter Yellow) */}
            <SummaryKpiGrid
              incomeFormatted={maskIDR(periodTotals.totalIncome)}
              expenseFormatted={maskIDR(periodTotals.totalExpenses)}
              netFormatted={maskIDR(periodTotals.netCashFlow)}
              isPrivacyMode={isPrivacyMode}
              onTogglePrivacy={togglePrivacyMode}
              partnerSplits={partnerComparison.map((p) => ({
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

            {/* LAVENDER CAPY & BARA AI SUMMARY CARD */}
            <CapyAiSummaryCard
              title="Capy & Bara AI Summary"
              message={aiSummaryMessage}
              mascotPose={
                filteredTransactions.length === 0
                  ? "sleep"
                  : periodTotals.netCashFlow < 0
                  ? "guard"
                  : periodTotals.savingsRatePercent >= 30
                  ? "ducky"
                  : "couple"
              }
            />

            {/* STATISTIK CARD (Matches Reference "Statistik" Card) */}
            <NeoCard className="p-6">
              <h2 className="font-display text-xl font-black text-d2-dark mb-4">
                Statistik
              </h2>
              <div className="space-y-3.5 text-sm sm:text-base">
                <div className="flex items-center justify-between border-b border-d2-dark/10 pb-3">
                  <span className="font-bold text-d2-muted">
                    Total Transaksi
                  </span>
                  <span className="font-display text-lg font-black text-d2-dark">
                    {filteredTransactions.length}
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-d2-dark/10 pb-3">
                  <span className="font-bold text-d2-muted">
                    Rata-rata Pengeluaran
                  </span>
                  <span className="font-display text-lg font-black text-d2-dark">
                    {maskIDR(averageExpense)}
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-d2-dark/10 pb-3">
                  <span className="font-bold text-d2-muted">
                    Rasio Tabungan (Savings Rate)
                  </span>
                  <span className="inline-flex items-center rounded-full border-2 border-d2-dark bg-d2-butter px-3 py-0.5 font-display text-sm font-black text-d2-dark">
                    {periodTotals.savingsRatePercent}%
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-d2-muted">
                    Total Kekayaan &amp; Tabungan Impian Berdua
                  </span>
                  <span className="font-display text-lg font-black text-d2-dark">
                    {maskIDR(
                      Math.max(0, allTimeTotals.netCashFlow) + totalGoalSaved
                    )}
                  </span>
                </div>
              </div>
            </NeoCard>

            {activeTab === "wealth" && (
              <NeoCard className="p-6 bg-d2-butter/40">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="font-display text-lg font-black text-d2-dark">
                      🪙 Ringkasan Kekayaan &amp; Porsi Pasangan
                    </h2>
                    <p className="text-xs font-bold text-d2-muted">
                      Akumulasi kas bersih sepanjang waktu + saldo Dream Planner
                    </p>
                  </div>
                  <PiggyBank size={22} className="text-d2-dark" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="rounded-2xl border-2 border-d2-dark bg-white p-4 shadow-neo-sm">
                    <p className="text-xs font-extrabold text-d2-muted">
                      Saldo Kas Bersih (All-Time)
                    </p>
                    <p className="mt-1 font-display text-xl font-black text-d2-dark">
                      {maskIDR(allTimeTotals.netCashFlow)}
                    </p>
                  </div>
                  <div className="rounded-2xl border-2 border-d2-dark bg-d2-mint p-4 shadow-neo-sm">
                    <p className="text-xs font-extrabold text-d2-dark/80">
                      Terkumpul di Dream Planner
                    </p>
                    <p className="mt-1 font-display text-xl font-black text-d2-dark">
                      {maskIDR(totalGoalSaved)}
                    </p>
                  </div>
                  <div className="rounded-2xl border-2 border-d2-dark bg-d2-lavender p-4 shadow-neo-sm">
                    <p className="text-xs font-extrabold text-d2-dark/80">
                      Total Net Worth Pasangan
                    </p>
                    <p className="mt-1 font-display text-xl font-black text-d2-dark">
                      {maskIDR(
                        Math.max(0, allTimeTotals.netCashFlow) + totalGoalSaved
                      )}
                    </p>
                  </div>
                </div>
              </NeoCard>
            )}

            {/* CHARTS ROW 1: 6-Month Bar Chart & Line Chart */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <NeoCard className="lg:col-span-6 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="font-display text-lg font-black text-d2-dark">
                      Pemasukan vs. Pengeluaran Bulanan
                    </h2>
                    <p className="text-xs font-bold text-d2-muted">
                      Perbandingan arus kas 6 bulan terakhir
                    </p>
                  </div>
                  <Sparkles size={18} className="text-d2-coral" />
                </div>

                <div className="h-72 w-full">
                  {isMounted ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={sixMonthSeries}
                        margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#EDE5D0" />
                        <XAxis
                          dataKey="label"
                          tick={{ fontSize: 11, fill: "#141414", fontWeight: 800 }}
                        />
                        <YAxis
                          tickFormatter={(v) => formatCompactIDR(Number(v))}
                          tick={{ fontSize: 11, fill: "#5C5852", fontWeight: 700 }}
                          width={68}
                        />
                        <Tooltip
                          formatter={(value: number, name: string) => [
                            formatIDR(value),
                            name === "income" ? "Pemasukan" : "Pengeluaran",
                          ]}
                          contentStyle={{
                            borderRadius: "16px",
                            border: "2.5px solid #141414",
                            boxShadow: "4px 4px 0px #141414",
                            fontWeight: 800,
                          }}
                        />
                        <Legend />
                        <Bar
                          dataKey="income"
                          name="Pemasukan"
                          fill="#5CE18B"
                          stroke="#141414"
                          strokeWidth={2}
                          radius={[8, 8, 0, 0]}
                        />
                        <Bar
                          dataKey="expense"
                          name="Pengeluaran"
                          fill="#F47A75"
                          stroke="#141414"
                          strokeWidth={2}
                          radius={[8, 8, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full w-full flex items-center justify-center rounded-2xl bg-d2-cream/70 border-2 border-dashed border-d2-dark/20 text-xs font-black text-d2-muted animate-pulse">
                      Memuat grafik tren...
                    </div>
                  )}
                </div>
              </NeoCard>

              <NeoCard className="lg:col-span-6 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="font-display text-lg font-black text-d2-dark">
                      Tren Pengeluaran &amp; Selisih Kas
                    </h2>
                    <p className="text-xs font-bold text-d2-muted">
                      Perkembangan pengeluaran dan tabungan bersih pasangan
                    </p>
                  </div>
                  <TrendingUp size={18} className="text-d2-dark" />
                </div>

                <div className="h-72 w-full">
                  {isMounted ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart
                        data={sixMonthSeries}
                        margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#EDE5D0" />
                        <XAxis
                          dataKey="label"
                          tick={{ fontSize: 11, fill: "#141414", fontWeight: 800 }}
                        />
                        <YAxis
                          tickFormatter={(v) => formatCompactIDR(Number(v))}
                          tick={{ fontSize: 11, fill: "#5C5852", fontWeight: 700 }}
                          width={68}
                        />
                        <Tooltip
                          formatter={(value: number, name: string) => [
                            formatIDR(value),
                            name,
                          ]}
                          contentStyle={{
                            borderRadius: "16px",
                            border: "2.5px solid #141414",
                            boxShadow: "4px 4px 0px #141414",
                            fontWeight: 800,
                          }}
                        />
                        <Legend />
                        <Line
                          type="monotone"
                          dataKey="expense"
                          name="Pengeluaran"
                          stroke="#EE6A5E"
                          strokeWidth={3.5}
                          dot={{
                            r: 5,
                            fill: "#F47A75",
                            stroke: "#141414",
                            strokeWidth: 2,
                          }}
                        />
                        <Line
                          type="monotone"
                          dataKey="net"
                          name="Selisih Bersih"
                          stroke="#141414"
                          strokeWidth={3.5}
                          dot={{
                            r: 5,
                            fill: "#5CE18B",
                            stroke: "#141414",
                            strokeWidth: 2,
                          }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full w-full flex items-center justify-center rounded-2xl bg-d2-cream/70 border-2 border-dashed border-d2-dark/20 text-xs font-black text-d2-muted animate-pulse">
                      Memuat tren selisih kas...
                    </div>
                  )}
                </div>
              </NeoCard>
            </div>

            {/* CHARTS ROW 2: Category Donut Chart & Partner Comparison */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <NeoCard className="lg:col-span-6 p-6">
                <h2 className="font-display text-lg font-black text-d2-dark">
                  Proporsi Kategori Pengeluaran
                </h2>
                <p className="text-xs font-bold text-d2-muted mb-4">
                  Distribusi pengeluaran untuk periode{" "}
                  {format(parseISO(`${selectedMonth}-01`), "MMMM yyyy")}
                </p>

                {expenseBreakdown.length === 0 ? (
                  <div className="rounded-2xl border-2 border-dashed border-d2-dark/30 bg-d2-cream p-10 text-center">
                    <p className="text-sm font-black text-d2-dark">
                      Belum ada data pengeluaran pada periode ini
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                    <div className="h-60 w-full">
                      {isMounted ? (
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={expenseBreakdown}
                              dataKey="totalAmount"
                              nameKey="name"
                              cx="50%"
                              cy="50%"
                              innerRadius={48}
                              outerRadius={84}
                              paddingAngle={3}
                            >
                              {expenseBreakdown.map((item) => (
                                <Cell
                                  key={item.categoryId}
                                  fill={item.color}
                                  stroke="#141414"
                                  strokeWidth={2}
                                />
                              ))}
                            </Pie>
                            <Tooltip
                              formatter={(val: number) => formatIDR(val)}
                              contentStyle={{
                                borderRadius: "14px",
                                border: "2px solid #141414",
                                fontWeight: 800,
                              }}
                            />
                          </PieChart>
                        </ResponsiveContainer>
                      ) : (
                        <div className="h-full w-full flex items-center justify-center rounded-2xl bg-d2-cream/70 border-2 border-dashed border-d2-dark/20 text-xs font-black text-d2-muted animate-pulse">
                          Memuat diagram...
                        </div>
                      )}
                    </div>

                    <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                      {expenseBreakdown.map((item) => (
                        <div
                          key={item.categoryId}
                          className="flex items-center justify-between rounded-2xl border-2 border-d2-dark bg-d2-cream px-3 py-2 text-xs shadow-neo-sm"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <CategoryIcon
                              iconName={item.icon}
                              color={item.color}
                              size="sm"
                            />
                            <span className="font-black text-d2-dark truncate">
                              {item.name}
                            </span>
                          </div>
                          <div className="text-right shrink-0 ml-2">
                            <p className="font-black text-d2-dark">
                              {maskCompact(item.totalAmount)}
                            </p>
                            <p className="text-[10px] font-extrabold text-d2-muted">
                              {item.percentage}%
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </NeoCard>

              <NeoCard className="lg:col-span-6 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="font-display text-lg font-black text-d2-dark">
                      Perbandingan Transaksi Pasangan
                    </h2>
                    <p className="text-xs font-bold text-d2-muted">
                      Pemasukan vs. pengeluaran masing-masing partner
                    </p>
                  </div>
                  <Users size={18} className="text-d2-dark" />
                </div>

                <div className="h-60 w-full">
                  {isMounted ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={partnerChartData}
                        margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#EDE5D0" />
                        <XAxis
                          dataKey="name"
                          tick={{ fontSize: 12, fill: "#141414", fontWeight: 900 }}
                        />
                        <YAxis
                          tickFormatter={(v) => formatCompactIDR(Number(v))}
                          tick={{ fontSize: 11, fill: "#5C5852", fontWeight: 700 }}
                          width={68}
                        />
                        <Tooltip
                          formatter={(val: number) => formatIDR(val)}
                          contentStyle={{
                            borderRadius: "14px",
                            border: "2px solid #141414",
                            fontWeight: 800,
                          }}
                        />
                        <Legend />
                        <Bar
                          dataKey="Pemasukan"
                          fill="#5CE18B"
                          stroke="#141414"
                          strokeWidth={2}
                          radius={[8, 8, 0, 0]}
                        />
                        <Bar
                          dataKey="Pengeluaran"
                          fill="#F47A75"
                          stroke="#141414"
                          strokeWidth={2}
                          radius={[8, 8, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full w-full flex items-center justify-center rounded-2xl bg-d2-cream/70 border-2 border-dashed border-d2-dark/20 text-xs font-black text-d2-muted animate-pulse">
                      Memuat perbandingan partner...
                    </div>
                  )}
                </div>

                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {partnerComparison.map((p) => {
                    return (
                      <div
                        key={p.userId}
                        className="rounded-2xl border-2 border-d2-dark bg-d2-cream p-3.5 shadow-neo-sm space-y-2.5"
                      >
                        <div className="flex items-center gap-2.5">
                          <PartnerAvatar
                            profile={{
                              full_name: p.fullName,
                              avatar_color: p.avatarColor,
                              avatar_emoji: p.avatarEmoji,
                            }}
                            size="sm"
                          />
                          <div className="min-w-0 text-xs">
                            <p className="font-black text-d2-dark truncate">
                              {p.fullName}
                            </p>
                            <p className="text-d2-muted font-bold">
                              Bayar {p.transactionsPaidCount}× • Catat{" "}
                              {p.transactionsLoggedCount}×
                            </p>
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-1.5 text-[11px]">
                          <div className="rounded-xl border border-d2-dark bg-d2-mint/30 px-2 py-1.5">
                            <p className="text-[9px] font-black uppercase text-d2-dark/70">
                              Masuk
                            </p>
                            <p className="font-display font-black text-d2-dark truncate">
                              {maskCompact(p.incomePaid)}
                            </p>
                          </div>
                          <div className="rounded-xl border border-d2-dark bg-d2-coral/30 px-2 py-1.5">
                            <p className="text-[9px] font-black uppercase text-d2-dark/70">
                              Keluar
                            </p>
                            <p className="font-display font-black text-[#B8322D] truncate">
                              {maskCompact(p.expensePaid)}
                            </p>
                          </div>
                          <div className="rounded-xl border border-d2-dark bg-d2-lime/40 px-2 py-1.5">
                            <p className="text-[9px] font-black uppercase text-d2-dark/70">
                              Selisih
                            </p>
                            <p className="font-display font-black text-d2-dark truncate">
                              {maskCompact(p.netCashFlow)}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </NeoCard>
            </div>

            {/* ROW 3: Most Frequently Used Categories */}
            <NeoCard className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="font-display text-lg font-black text-d2-dark">
                    Kategori Paling Sering Dipakai
                  </h2>
                  <p className="text-xs font-bold text-d2-muted">
                    Diurutkan berdasarkan frekuensi transaksi
                  </p>
                </div>
                <Flame size={18} className="text-d2-coral" />
              </div>

              {mostFrequentCategories.length === 0 ? (
                <div className="rounded-2xl border-2 border-dashed border-d2-dark/30 bg-d2-cream p-6 text-center text-xs font-extrabold text-d2-muted">
                  Belum ada aktivitas kategori pada periode ini.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  {mostFrequentCategories.slice(0, 8).map((cat, idx) => (
                    <div
                      key={`${cat.categoryId}-${cat.type}`}
                      className="rounded-2xl border-2 border-d2-dark bg-d2-cream p-4 flex items-center justify-between gap-3 shadow-neo-sm"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <CategoryIcon
                          iconName={cat.icon}
                          color={cat.color}
                          size="md"
                        />
                        <div className="min-w-0">
                          <span className="text-[10px] font-black uppercase text-d2-muted">
                            #{idx + 1} •{" "}
                            {cat.type === "income" ? "Masuk" : "Keluar"}
                          </span>
                          <p className="font-display text-sm font-black text-d2-dark truncate">
                            {cat.name}
                          </p>
                          <p className="text-xs font-extrabold text-d2-muted">
                            {maskCompact(cat.totalAmount)}
                          </p>
                        </div>
                      </div>
                      <span className="rounded-xl border-2 border-d2-dark bg-d2-butter px-2.5 py-1 text-xs font-black text-d2-dark shrink-0">
                        {cat.transactionCount}x
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </NeoCard>
          </>
        )}
      </div>
    </AppShell>
  );
}

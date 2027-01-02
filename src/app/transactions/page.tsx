"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { format, parseISO } from "date-fns";
import {
  Calendar,
  Download,
  Filter,
  HeartHandshake,
  Plus,
  Search,
  X,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { TransactionForm } from "@/components/transactions/TransactionForm";
import { MonthlyCalendarView } from "@/components/transactions/MonthlyCalendarView";
import {
  CoralPageHeader,
  NeoCard,
  PeriodFilterMode,
  SummaryKpiGrid,
  TransactionItemCard,
} from "@/components/ui/NeoDesignSystem";
import { PdfExportPreviewModal } from "@/components/ui/PdfExportPreviewModal";
import { DeleteConfirmationModal } from "@/components/ui/DeleteConfirmationModal";
import { useCoupleWorkspace } from "@/hooks/useCoupleWorkspace";
import { formatIDR } from "@/utils/currency";
import { exportTransactionsToCSV } from "@/utils/csvExport";
import { useLanguage } from "@/hooks/useLanguage";
import {
  calculateCombinedTotals,
  calculatePartnerBreakdown,
} from "@/utils/analytics";
import { Transaction } from "@/types/database";
import type { TransactionFormValues } from "@/schemas/validation";

export default function TransactionsPage() {
  const {
    profile,
    couple,
    members,
    categories,
    transactions,
    selectedMonth,
    setSelectedMonth,
    isPrivacyMode,
    togglePrivacyMode,
    editTransaction,
    removeTransaction,
    reactToTransaction,
  } = useCoupleWorkspace();

  const { language, t } = useLanguage();
  const [periodMode, setPeriodMode] = useState<PeriodFilterMode>("month");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedType, setSelectedType] = useState<
    "all" | "expense" | "income"
  >("all");
  const [selectedMemberId, setSelectedMemberId] = useState<string>("all");
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("all");
  const [specificDate, setSpecificDate] = useState<string>("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const activeFilters = [selectedType, selectedCategoryId].filter(value => value !== "all").length + Number(selectedMemberId !== "all") + Number(Boolean(specificDate));
  const [viewMode, setViewMode] = useState<"list" | "calendar">("list");

  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [txToDelete, setTxToDelete] = useState<Transaction | null>(null);
  const [isDeletingTx, setIsDeletingTx] = useState(false);

  const maskIDR = (amount: number) =>
    isPrivacyMode ? "Rp •••••••" : formatIDR(amount);

  const filteredTransactions = useMemo(() => {
    const [selYear, selMonthNum] = selectedMonth.split("-").map(Number);
    const targetQuarter = Math.floor((selMonthNum - 1) / 3);

    return transactions.filter((tx) => {
      if (specificDate) {
        if (tx.occurred_on !== specificDate) return false;
      } else if (periodMode === "month") {
        if (!tx.occurred_on.startsWith(selectedMonth)) return false;
      } else if (periodMode === "year") {
        if (!tx.occurred_on.startsWith(`${selYear}-`)) return false;
      } else if (periodMode === "quarter") {
        const [y, m] = tx.occurred_on.split("-").map(Number);
        if (y !== selYear || Math.floor((m - 1) / 3) !== targetQuarter) {
          return false;
        }
      }

      if (selectedType !== "all" && tx.type !== selectedType) {
        return false;
      }
      if (selectedMemberId !== "all" && tx.paid_by !== selectedMemberId) {
        return false;
      }
      if (selectedCategoryId !== "all" && tx.category_id !== selectedCategoryId) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const descMatch = tx.description.toLowerCase().includes(q);
        const catMatch = (tx.category?.name || "").toLowerCase().includes(q);
        const payerMatch = (tx.payer_profile?.full_name || "")
          .toLowerCase()
          .includes(q);
        if (!descMatch && !catMatch && !payerMatch) return false;
      }
      return true;
    });
  }, [
    transactions,
    periodMode,
    specificDate,
    selectedMonth,
    selectedType,
    selectedMemberId,
    selectedCategoryId,
    searchQuery,
  ]);

  const filteredSummary = useMemo(
    () => calculateCombinedTotals(filteredTransactions),
    [filteredTransactions]
  );

  const groupedByDate = useMemo(() => {
    const ID_DAYS = [
      "Minggu",
      "Senin",
      "Selasa",
      "Rabu",
      "Kamis",
      "Jumat",
      "Sabtu",
    ];
    const EN_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    const map = new Map<
      string,
      {
        dateKey: string;
        dayNumber: string;
        monthYear: string;
        dayName: string;
        totalIncome: number;
        totalExpense: number;
        items: Transaction[];
      }
    >();

    for (const tx of filteredTransactions) {
      const dateKey = (tx.occurred_on || "").slice(0, 10) || "unknown";
      let group = map.get(dateKey);
      if (!group) {
        let dayNumber = "--";
        let monthYear = "";
        let dayName = "";
        try {
          const parsed = parseISO(dateKey);
          dayNumber = format(parsed, "dd");
          monthYear = format(parsed, "MM.yyyy");
          dayName =
            language === "en"
              ? EN_DAYS[parsed.getDay()]
              : ID_DAYS[parsed.getDay()];
        } catch {
          dayNumber = dateKey;
        }
        group = {
          dateKey,
          dayNumber,
          monthYear,
          dayName,
          totalIncome: 0,
          totalExpense: 0,
          items: [],
        };
        map.set(dateKey, group);
      }

      const amt = Math.round(Number(tx.amount) || 0);
      if (tx.type === "income") {
        group.totalIncome += amt;
      } else {
        group.totalExpense += amt;
      }
      group.items.push(tx);
    }

    return Array.from(map.values()).sort((a, b) =>
      b.dateKey.localeCompare(a.dateKey)
    );
  }, [filteredTransactions, language]);

  const handleUpdateTransaction = async (values: TransactionFormValues) => {
    if (!editingTx) return;
    await editTransaction(editingTx.id, values);
    setEditingTx(null);
  };

  const handleDeleteTransaction = (txId: string) => {
    const found = transactions.find((tx) => tx.id === txId);
    if (found) {
      setTxToDelete(found);
    }
  };

  const handleConfirmDelete = async () => {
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

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedType("all");
    setSelectedMemberId("all");
    setSelectedCategoryId("all");
    setSpecificDate("");
    setPeriodMode("month");
  };

  const [isPdfPreviewOpen, setIsPdfPreviewOpen] = useState(false);

  const partnerBreakdowns = useMemo(
    () => calculatePartnerBreakdown(filteredTransactions, members),
    [filteredTransactions, members]
  );

  const pdfReportData = useMemo(
    () => ({
      title: "Riwayat Transaksi Pasangan",
      coupleName: couple?.name || "Couple Workspace",
      periodLabel:
        periodMode === "all"
          ? "Semua Periode"
          : format(parseISO(`${selectedMonth}-01`), "MMMM yyyy"),
      fileName: `Couple-Tracker-transaksi-${selectedMonth}`,
      totalIncome: filteredSummary.totalIncome,
      totalExpense: filteredSummary.totalExpenses,
      netCashFlow: filteredSummary.netCashFlow,
      partnerBreakdowns,
      transactions: filteredTransactions,
      categories,
      members,
    }),
    [
      couple?.name,
      periodMode,
      selectedMonth,
      filteredSummary,
      partnerBreakdowns,
      filteredTransactions,
      categories,
      members,
    ]
  );

  return (
    <AppShell>
      <div className="space-y-6">
        <CoralPageHeader
          mascotKind="transactions"
          title={language === "en" ? "Transaction History" : "Riwayat Transaksi"}
          subtitle={language === "en" ? "Monitor, filter, and manage couple finances transparently" : "Pantau, filter, dan kelola seluruh transaksi pasangan secara transparan"}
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
          onConfirm={handleConfirmDelete}
          onCancel={() => setTxToDelete(null)}
        />

        {!couple ? (
          <NeoCard className="p-8 text-center">
            <HeartHandshake size={28} className="mx-auto mb-3 text-d2-dark" />
            <h2 className="font-display text-xl font-black text-d2-dark">
              Belum Ada Couple Workspace Aktif
            </h2>
            <p className="mt-1 text-xs font-bold text-d2-muted max-w-md mx-auto">
              Buat atau gabung ke couple workspace untuk mulai mencatat
              pemasukan dan pengeluaran berdua.
            </p>
            <Link
              href="/invite"
              className="mt-4 inline-flex items-center gap-2 rounded-2xl border-2 border-d2-dark bg-d2-butter px-5 py-2.5 text-xs font-black text-d2-dark shadow-neo-sm"
            >
              Sambungkan Couple Workspace
            </Link>
          </NeoCard>
        ) : (
          <>
            {/* 3-COLUMN KPI SUMMARY */}
            <div className="flex w-full gap-2 rounded-2xl border-[2.5px] border-d2-dark bg-d2-cream p-2 shadow-neo-sm sm:w-auto" role="group" aria-label="Tampilkan transaksi per orang">
              {members.map((member) => (
                <button
                  key={member.user_id}
                  type="button"
                  aria-pressed={selectedMemberId === member.user_id}
                  onClick={() => setSelectedMemberId(selectedMemberId === member.user_id ? "all" : member.user_id)}
                  className={`min-w-0 flex-1 rounded-xl border-2 border-d2-dark px-3 py-2 text-xs font-black sm:flex-none sm:px-4 sm:text-sm ${selectedMemberId === member.user_id ? "bg-d2-dark text-white" : "bg-white text-d2-dark"}`}
                >
                  {member.profile?.full_name || "Partner"}
                </button>
              ))}
            </div>
            <SummaryKpiGrid
              incomeFormatted={maskIDR(filteredSummary.totalIncome)}
              expenseFormatted={maskIDR(filteredSummary.totalExpenses)}
              netFormatted={maskIDR(filteredSummary.netCashFlow)}
              netLabel="Sisa Saldo"
              isPrivacyMode={isPrivacyMode}
              onTogglePrivacy={togglePrivacyMode}
              partnerSplits={partnerBreakdowns
                .filter((partner) => selectedMemberId === "all" || partner.userId === selectedMemberId)
                .map((partner) => ({
                  userId: partner.userId,
                  name: partner.fullName.split(" ")[0],
                  incomeFormatted: maskIDR(partner.incomePaid),
                  expenseFormatted: maskIDR(partner.expensePaid),
                  netFormatted: maskIDR(partner.netCashFlow),
                }))}
            />

            {/* SEARCH & FILTER BAR */}
            <NeoCard className="p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-d2-dark">
                  <Filter size={14} className="text-d2-coral" />
                  <span>Filter &amp; Cari Transaksi</span>
                </div>
                <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="text-xs font-black text-d2-dark underline"
                  >
                    Reset Filter
                  </button>
                  <button
                    type="button"
                    disabled={filteredTransactions.length === 0}
                    onClick={() =>
                      exportTransactionsToCSV(
                        filteredTransactions,
                        `Couple-Tracker-${selectedMonth}`
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-full border-2 border-d2-dark bg-d2-mint px-3.5 py-1.5 text-xs font-black text-d2-dark shadow-neo-sm transition-transform duration-75 active:scale-95 disabled:opacity-40"
                  >
                    <Download size={13} strokeWidth={2.8} />
                    <span>Export CSV</span>
                  </button>
                  <Link
                    href="/transactions/new"
                    className="inline-flex items-center gap-1.5 rounded-full border-2 border-d2-dark bg-d2-butter px-3.5 py-1.5 text-xs font-black text-d2-dark shadow-neo-sm"
                  >
                    <Plus size={14} strokeWidth={2.8} />
                    <span>Catat Baru</span>
                  </Link>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center rounded-2xl border-2 border-d2-dark bg-d2-cream px-3.5 py-2.5">
                  <Search size={16} className="text-d2-muted mr-2 shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari deskripsi, kategori, partner..."
                    className="w-full bg-transparent text-xs sm:text-sm font-extrabold text-d2-dark placeholder:text-d2-muted/60 focus:outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      className="text-d2-muted hover:text-d2-dark"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>

                {/* 1-Tap Horizontal Quick Filter Pills */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
                  {(() => {
                    const todayStr = format(new Date(), "yyyy-MM-dd");
                    return [
                      {
                        label: language === "en" ? "All" : "Semua",
                        active:
                          selectedType === "all" &&
                          !specificDate &&
                          selectedMemberId === "all",
                        onClick: () => {
                          setSelectedType("all");
                          setSpecificDate("");
                          setSelectedMemberId("all");
                        },
                      },
                      {
                        label: language === "en" ? "Today" : "Hari Ini",
                        active: specificDate === todayStr,
                        onClick: () =>
                          setSpecificDate(specificDate === todayStr ? "" : todayStr),
                      },
                      {
                        label: language === "en" ? "Expense" : "Pengeluaran",
                        active: selectedType === "expense",
                        onClick: () =>
                          setSelectedType(
                            selectedType === "expense" ? "all" : "expense"
                          ),
                      },
                      {
                        label: language === "en" ? "Income" : "Pemasukan",
                        active: selectedType === "income",
                        onClick: () =>
                          setSelectedType(
                            selectedType === "income" ? "all" : "income"
                          ),
                      },
                      ...(profile?.id
                        ? [
                            {
                              label: language === "en" ? "Mine" : "Milikku",
                              active: selectedMemberId === profile.id,
                              onClick: () =>
                                setSelectedMemberId(
                                  selectedMemberId === profile.id
                                    ? "all"
                                    : profile.id
                                ),
                            },
                          ]
                        : []),
                    ];
                  })().map((chip) => (
                    <button
                      key={chip.label}
                      type="button"
                      onClick={chip.onClick}
                      className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-extrabold transition active:scale-95 ${
                        chip.active
                          ? "bg-[#1A1A22] text-white shadow-xs"
                          : "bg-white text-[#6B7280] border border-black/8 hover:bg-[#F7F5F2] hover:text-[#1A1A22]"
                      }`}
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>

                <button type="button" aria-expanded={filtersOpen} aria-controls="transaction-filters"
                  className="sm:hidden flex min-h-11 w-full items-center justify-between rounded-xl border-2 border-d2-dark px-3 text-sm font-bold"
                  onClick={() => setFiltersOpen(open => !open)}>
                  <span>{language === "en" ? "Filters" : "Filter transaksi"}{activeFilters > 0 && ` (${activeFilters})`}</span>
                  <span aria-hidden="true">{filtersOpen ? "-" : "+"}</span>
                </button>
              </div>
              <div id="transaction-filters" className={filtersOpen ? "space-y-3" : "hidden sm:block space-y-3"}>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
<select
                    aria-label={language === "en" ? "Type" : "Jenis transaksi"}
                    value={selectedType}
                    onChange={(e) =>
                      setSelectedType(
                        e.target.value as "all" | "expense" | "income"
                      )
                    }
                    className="rounded-2xl border-2 border-d2-dark bg-white px-3 py-2.5 text-xs sm:text-sm font-extrabold text-d2-dark focus:outline-none"
                  >
                    <option value="all">{language === "en" ? "All Types" : "Semua Tipe"}</option>
                    <option value="expense">{language === "en" ? "Expenses Only" : "Pengeluaran Saja"}</option>
                    <option value="income">{language === "en" ? "Income Only" : "Pemasukan Saja"}</option>
                  </select>

                  <select
                    aria-label={language === "en" ? "Category" : "Kategori"}
                    value={selectedCategoryId}
                    onChange={(e) => setSelectedCategoryId(e.target.value)}
                    className="rounded-2xl border-2 border-d2-dark bg-white px-3 py-2.5 text-xs sm:text-sm font-extrabold text-d2-dark focus:outline-none"
                  >
                    <option value="all">{language === "en" ? "All Categories" : "Semua Kategori"}</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name} ({cat.type === "income" ? (language === "en" ? "In" : "Masuk") : (language === "en" ? "Out" : "Keluar")})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <label className="relative inline-flex items-center gap-2 rounded-xl border-2 border-d2-dark bg-d2-cream px-3 py-2 text-xs font-extrabold text-d2-dark cursor-pointer">
                    <Calendar size={14} className="text-d2-coral shrink-0" />
                    <span>
                      Tanggal Spesifik:{" "}
                      <strong className="text-d2-dark">
                        {specificDate
                          ? format(parseISO(specificDate), "dd MMM yyyy")
                          : "Semua Tanggal (Ketuk untuk pilih)"}
                      </strong>
                    </span>
                    <input
                      type="date"
                      value={specificDate}
                      onChange={(e) => setSpecificDate(e.target.value)}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                  </label>
                  {specificDate && (
                    <button
                      type="button"
                      onClick={() => setSpecificDate("")}
                      className="rounded-xl border-2 border-d2-dark bg-d2-coral-light px-3 py-1.5 text-xs font-black text-d2-dark"
                    >
                      Reset Tanggal
                    </button>
                  )}
                </div>
              </div>
            </NeoCard>

            {/* TRANSACTIONS LIST / CALENDAR */}
            <NeoCard className="p-4 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex rounded-xl border-2 border-d2-dark bg-d2-cream p-0.5 shadow-neo-sm">
                  <button
                    type="button"
                    onClick={() => setViewMode("list")}
                    className={`rounded-lg px-3 py-1 text-xs font-black transition ${
                      viewMode === "list"
                        ? "bg-d2-dark text-white"
                        : "text-d2-dark"
                    }`}
                  >
                    Daftar Harian
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("calendar")}
                    className={`rounded-lg px-3 py-1 text-xs font-black transition ${
                      viewMode === "calendar"
                        ? "bg-d2-dark text-white"
                        : "text-d2-dark"
                    }`}
                  >
                    Kalender
                  </button>
                </div>
                {specificDate && (
                  <button
                    type="button"
                    onClick={() => setSpecificDate("")}
                    className="rounded-lg border-2 border-d2-dark bg-d2-coral-light px-2.5 py-1 text-[11px] font-black text-d2-dark"
                  >
                    Semua Tanggal
                  </button>
                )}
              </div>

              {viewMode === "calendar" && (
                <MonthlyCalendarView
                  selectedMonth={selectedMonth}
                  transactions={transactions.filter((tx) =>
                    selectedMemberId === "all" || tx.paid_by === selectedMemberId
                  )}
                  selectedDate={specificDate}
                  onSelectDate={(d) => setSpecificDate(d)}
                  isPrivacyMode={isPrivacyMode}
                />
              )}

              {filteredTransactions.length === 0 ? (
                <div className="rounded-2xl border-2 border-dashed border-d2-dark/30 bg-d2-cream p-10 text-center">
                  <p className="font-display text-lg font-black text-d2-dark">
                    Belum ada transaksi yang sesuai filter
                  </p>
                  <p className="mt-1 text-xs font-bold text-d2-muted">
                    Tambahkan pemasukan atau pengeluaran baru atau ubah filter
                    di atas.
                  </p>
                  <Link
                    href="/transactions/new"
                    className="mt-4 inline-flex items-center gap-2 rounded-2xl border-2 border-d2-dark bg-d2-butter px-4 py-2.5 text-xs font-black text-d2-dark shadow-neo-sm"
                  >
                    <Plus size={15} />
                    <span>Catat Transaksi Pertama</span>
                  </Link>
                </div>
              ) : (
                <div className="space-y-5">
                  {groupedByDate.map((group) => (
                    <div key={group.dateKey} className="space-y-1 rounded-2xl border-2 border-d2-dark/30 bg-white p-3 sm:p-4">
                      {/* Daily Date Header + Total Pemasukan & Pengeluaran Harian */}
                      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-xl bg-d2-cream px-3 py-2 sm:border-2 sm:border-d2-dark sm:px-4 sm:shadow-neo-sm">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-display text-xl sm:text-2xl font-black text-d2-dark leading-none tabular-nums">
                            {group.dayNumber}
                          </span>
                          <div className="flex flex-col leading-tight">
                            <span className="text-[10px] font-bold text-d2-muted tabular-nums">
                              {group.monthYear}
                            </span>
                            <span className="inline-flex w-fit rounded-md border border-d2-dark bg-d2-dark px-1.5 py-0.5 text-[9.5px] font-black text-white leading-none mt-0.5">
                              {group.dayName}
                            </span>
                          </div>
                        </div>

                        <div className="flex max-w-full flex-wrap items-center gap-x-3 gap-y-1 sm:gap-5 sm:text-right [overflow-wrap:anywhere]">
                          <div>
                            <p className="text-[9px] font-extrabold uppercase text-d2-muted leading-none">
                              {language === "en" ? "In" : "Masuk"}
                            </p>
                            <p className="font-display text-xs sm:text-sm font-black text-[#0D7A3E] tabular-nums mt-0.5">
                              {maskIDR(group.totalIncome)}
                            </p>
                          </div>
                          <div>
                            <p className="text-[9px] font-extrabold uppercase text-d2-muted leading-none">
                              {language === "en" ? "Out" : "Keluar"}
                            </p>
                            <p className="font-display text-xs sm:text-sm font-black text-[#D9383A] tabular-nums mt-0.5">
                              {maskIDR(group.totalExpense)}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Transactions for this Day */}
                      <div className="space-y-1">
                        {group.items.map((tx) => {
                          const payerName =
                            tx.payer_profile?.full_name?.split(" ")[0] ||
                            "Partner";
                          const creatorName =
                            tx.creator_profile?.full_name?.split(" ")[0] ||
                            "Partner";

                          return (
                            <TransactionItemCard
                              key={tx.id}
                              groupedByDay
                              id={tx.id}
                              description={tx.description}
                              amountFormatted={`${
                                tx.type === "income" ? "+" : "-"
                              }${maskIDR(tx.amount)}`}
                              type={tx.type}
                              scope={tx.scope || "shared"}
                              categoryName={tx.category?.name || "Kategori"}
                              categoryIcon={tx.category?.icon}
                              categoryColor={tx.category?.color}
                              occurredOnFormatted={format(
                                parseISO(tx.occurred_on),
                                "dd MMM yyyy"
                              )}
                              paidByName={payerName}
                              paidByEmoji={tx.payer_profile?.avatar_emoji}
                              createdByName={creatorName}
                              reactions={tx.reactions}
                              onReact={(emoji) =>
                                reactToTransaction(tx.id, emoji)
                              }
                              currentUserId={profile?.id}
                              onEdit={() => setEditingTx(tx)}
                              onToggleHidden={tx.created_by === profile?.id ? () => editTransaction(tx.id, {
                                type: tx.type,
                                scope: tx.scope === "personal" ? "shared" : "personal",
                                amount: tx.amount,
                                category_id: tx.category_id,
                                paid_by: tx.paid_by,
                                description: tx.description,
                                occurred_on: tx.occurred_on,
                                wallet_name: tx.wallet_name,
                              }) : undefined}
                              onDelete={(id) => handleDeleteTransaction(id)}
                              walletName={tx.wallet_name}
                            />
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </NeoCard>
          </>
        )}

        {/* EDIT TRANSACTION MODAL */}
        {editingTx && profile && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-d2-dark/60 backdrop-blur-sm p-4 overflow-y-auto">
            <div className="w-full max-w-2xl rounded-3xl border-[2.5px] border-d2-dark bg-white p-6 sm:p-8 shadow-neo-lg my-8 max-h-[92vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="font-display text-xl font-black text-d2-dark">
                    Edit Transaksi Pasangan
                  </h2>
                  <p className="text-xs font-bold text-d2-muted">
                    Perubahan langsung tersinkronisasi ke layar pasanganmu.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingTx(null)}
                  className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-d2-dark bg-d2-cream text-d2-dark"
                >
                  <X size={16} />
                </button>
              </div>

              <TransactionForm
                currentProfile={profile}
                members={members}
                categories={categories}
                initialTransaction={editingTx}
                onSubmitTransaction={handleUpdateTransaction}
                onCancel={() => setEditingTx(null)}
                submitLabel="Simpan Perubahan"
              />
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}

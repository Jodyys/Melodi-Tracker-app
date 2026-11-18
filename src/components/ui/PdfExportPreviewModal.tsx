"use client";

import React, { useState } from "react";
import { format, parseISO } from "date-fns";
import { Download, FileText, Loader2, X } from "lucide-react";
import { downloadCoupleReportPdf, PdfReportData } from "@/utils/pdfExport";
import { formatIDR } from "@/utils/currency";
import {
  CapybaraMascotSvg,
  CapyMiniIcon,
  getCapyVariantForName,
} from "@/components/ui/BrandLogo";

interface PdfExportPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  reportData: PdfReportData | null;
}

export function PdfExportPreviewModal({
  isOpen,
  onClose,
  reportData,
}: PdfExportPreviewModalProps) {
  const [isDownloading, setIsDownloading] = useState(false);

  if (!isOpen || !reportData) return null;

  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      await downloadCoupleReportPdf(reportData);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-d2-dark/65 backdrop-blur-sm p-3 sm:p-6">
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-3xl border-[2.5px] border-d2-dark bg-d2-cream shadow-neo-lg overflow-hidden">
        {/* Top Modal Action Bar */}
        <div className="flex items-center justify-between gap-2 border-b-[2.5px] border-d2-dark bg-white px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2 min-w-0">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl border-2 border-d2-dark bg-d2-butter shrink-0">
              <FileText size={16} />
            </span>
            <div className="min-w-0">
              <h3 className="font-display text-sm sm:text-base font-black text-d2-dark truncate">
                Pratinjau Laporan PDF
              </h3>
              <p className="text-[11px] font-bold text-d2-muted truncate">
                {reportData.fileName}.pdf
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDownload}
              disabled={isDownloading}
              className="inline-flex items-center gap-1.5 rounded-xl border-2 border-d2-dark bg-d2-mint px-3.5 py-2 text-xs font-black text-d2-dark shadow-neo-sm transition hover:-translate-y-0.5 disabled:opacity-60"
            >
              {isDownloading ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Download size={14} />
              )}
              <span>{isDownloading ? "Menyiapkan..." : "Download PDF"}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup pratinjau"
              className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-d2-dark bg-d2-coral-light text-d2-dark shadow-neo-sm"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Visual PDF Sheet Preview */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-6">
          <div className="mx-auto max-w-xl rounded-2xl border-2 border-d2-dark bg-white p-4 sm:p-6 shadow-neo space-y-4">
            {/* Coral PDF Header Preview */}
            <div className="rounded-2xl border-2 border-d2-dark bg-d2-coral p-4 text-white flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-display text-base sm:text-lg font-black leading-tight">
                  Melodi - {reportData.title}
                </p>
                <p className="text-xs font-bold text-white/95 mt-1 truncate">
                  Ruang Pasangan: {reportData.coupleName}
                </p>
                <p className="text-[11px] font-semibold text-white/90">
                  Periode: {reportData.periodLabel}
                </p>
              </div>
              <div className="h-12 w-12 rounded-xl border-2 border-d2-dark bg-white p-1 shrink-0 overflow-hidden">
                <CapybaraMascotSvg />
              </div>
            </div>

            {/* 3 KPI Boxes */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="rounded-xl border-2 border-d2-dark bg-d2-mint p-3">
                <p className="text-[10px] font-black uppercase text-d2-dark/80">
                  Total Pemasukan
                </p>
                <p className="mt-1 font-display text-sm sm:text-base font-black text-d2-dark">
                  {formatIDR(reportData.totalIncome)}
                </p>
              </div>
              <div className="rounded-xl border-2 border-d2-dark bg-d2-coral-light p-3">
                <p className="text-[10px] font-black uppercase text-d2-dark/80">
                  Total Pengeluaran
                </p>
                <p className="mt-1 font-display text-sm sm:text-base font-black text-d2-dark">
                  {formatIDR(reportData.totalExpense)}
                </p>
              </div>
              <div className="rounded-xl border-2 border-d2-dark bg-d2-butter p-3">
                <p className="text-[10px] font-black uppercase text-d2-dark/80">
                  Selisih (Net)
                </p>
                <p className="mt-1 font-display text-sm sm:text-base font-black text-d2-dark">
                  {formatIDR(reportData.netCashFlow)}
                </p>
              </div>
            </div>

            {/* Partner Breakdown Preview */}
            <div className="space-y-2">
              <p className="font-display text-xs font-black uppercase tracking-wider text-d2-dark">
                Rincian Keuangan Per Partner (Dipisah)
              </p>
              <div className="overflow-x-auto rounded-xl border-2 border-d2-dark">
                <table className="w-full text-left text-[11px]">
                  <thead className="bg-d2-dark text-white">
                    <tr>
                      <th className="px-2.5 py-2 font-black">Partner</th>
                      <th className="px-2.5 py-2 font-black">Masuk</th>
                      <th className="px-2.5 py-2 font-black">Keluar</th>
                      <th className="px-2.5 py-2 font-black">Selisih</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-d2-dark/15 bg-white">
                    {reportData.partnerBreakdowns.map((p) => (
                      <tr key={p.userId}>
                        <td className="px-2.5 py-2 font-black text-d2-dark">
                          {p.fullName}
                        </td>
                        <td className="px-2.5 py-2 font-bold text-[#0D7A3E]">
                          {formatIDR(p.incomePaid)}
                        </td>
                        <td className="px-2.5 py-2 font-bold text-[#B8322D]">
                          {formatIDR(p.expensePaid)}
                        </td>
                        <td className="px-2.5 py-2 font-black text-d2-dark">
                          {formatIDR(p.netCashFlow)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Transactions Table Preview - DIPISAH PER PARTNER */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="font-display text-xs font-black uppercase tracking-wider text-d2-dark">
                  Daftar Transaksi Per Partner (Dipisah)
                </p>
                <span className="text-[11px] font-bold text-d2-muted">
                  Total {reportData.transactions.length} catatan
                </span>
              </div>

              {(() => {
                const partnerGroups: Array<{
                  name: string;
                  transactions: typeof reportData.transactions;
                  totalExpense: number;
                  totalIncome: number;
                }> = [];

                if (reportData.members && reportData.members.length > 0) {
                  reportData.members.forEach((m) => {
                    const txs = reportData.transactions.filter(
                      (tx) => tx.paid_by === m.user_id
                    );
                    partnerGroups.push({
                      name: m.profile?.full_name || "Partner",
                      transactions: txs,
                      totalExpense: txs
                        .filter((t) => t.type === "expense")
                        .reduce((acc, cur) => acc + cur.amount, 0),
                      totalIncome: txs
                        .filter((t) => t.type === "income")
                        .reduce((acc, cur) => acc + cur.amount, 0),
                    });
                  });

                  const unassignedTxs = reportData.transactions.filter(
                    (tx) =>
                      !reportData.members.some((m) => m.user_id === tx.paid_by)
                  );
                  if (unassignedTxs.length > 0) {
                    partnerGroups.push({
                      name: "Transaksi Bersama / Lainnya",
                      transactions: unassignedTxs,
                      totalExpense: unassignedTxs
                        .filter((t) => t.type === "expense")
                        .reduce((acc, cur) => acc + cur.amount, 0),
                      totalIncome: unassignedTxs
                        .filter((t) => t.type === "income")
                        .reduce((acc, cur) => acc + cur.amount, 0),
                    });
                  }
                } else {
                  partnerGroups.push({
                    name: "Catatan Keuangan Pasangan",
                    transactions: reportData.transactions,
                    totalExpense: reportData.totalExpense,
                    totalIncome: reportData.totalIncome,
                  });
                }

                return partnerGroups.map((group, idx) => (
                  <div key={group.name} className="space-y-2">
                    <div
                      className={`flex items-center justify-between rounded-xl border-2 border-d2-dark px-3 py-2 ${
                        idx === 0
                          ? "bg-d2-lavender"
                          : idx === 1
                          ? "bg-d2-butter"
                          : "bg-d2-mint"
                      }`}
                    >
                      <div className="flex items-center gap-1.5 min-w-0">
                        <CapyMiniIcon
                          variant={getCapyVariantForName(group.name)}
                          size={16}
                        />
                        <span className="font-display text-xs font-black text-d2-dark truncate">
                          Catatan {group.name} ({group.transactions.length}{" "}
                          transaksi)
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-[10px] sm:text-[11px] font-extrabold text-d2-dark shrink-0">
                        <span>
                          Keluar: <strong>{formatIDR(group.totalExpense)}</strong>
                        </span>
                        {group.totalIncome > 0 && (
                          <span className="hidden sm:inline">
                            | Masuk:{" "}
                            <strong>{formatIDR(group.totalIncome)}</strong>
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="overflow-x-auto rounded-xl border-2 border-d2-dark">
                      <table className="w-full text-left text-[11px]">
                        <thead className="bg-d2-dark text-white">
                          <tr>
                            <th className="px-2.5 py-2 font-black">Tanggal</th>
                            <th className="px-2.5 py-2 font-black">Deskripsi</th>
                            <th className="px-2.5 py-2 font-black">Kategori</th>
                            <th className="px-2.5 py-2 font-black text-right">
                              Nominal
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-d2-dark/15 bg-white">
                          {group.transactions.length === 0 ? (
                            <tr>
                              <td
                                colSpan={4}
                                className="px-3 py-3 text-center font-bold text-d2-muted"
                              >
                                Belum ada transaksi tercatat atas nama {group.name}
                              </td>
                            </tr>
                          ) : (
                            group.transactions.map((tx) => {
                              const cat =
                                tx.category?.name ||
                                reportData.categories.find(
                                  (c) => c.id === tx.category_id
                                )?.name ||
                                "Lainnya";
                              const dateStr = (() => {
                                try {
                                  return format(
                                    parseISO(tx.occurred_on),
                                    "dd MMM yyyy"
                                  );
                                } catch {
                                  return tx.occurred_on;
                                }
                              })();

                              return (
                                <tr key={tx.id}>
                                  <td className="px-2.5 py-2 font-bold text-d2-muted whitespace-nowrap">
                                    {dateStr}
                                  </td>
                                  <td className="px-2.5 py-2 font-extrabold text-d2-dark">
                                    {tx.description || "-"}
                                  </td>
                                  <td className="px-2.5 py-2 font-semibold text-d2-dark/70">
                                    {cat}
                                  </td>
                                  <td
                                    className={`px-2.5 py-2 font-black text-right whitespace-nowrap ${
                                      tx.type === "income"
                                        ? "text-[#0D7A3E]"
                                        : "text-[#B8322D]"
                                    }`}
                                  >
                                    {tx.type === "income" ? "+" : "-"}
                                    {formatIDR(tx.amount)}
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ));
              })()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


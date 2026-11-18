import { format, parseISO } from "date-fns";
import { Transaction } from "@/types/database";

function escapeCsvCell(value: string | number | undefined | null): string {
  const str = String(value ?? "");
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportTransactionsToCSV(
  transactions: Transaction[],
  fileNamePrefix = "Melodi-transaksi"
): void {
  const headers = [
    "Tanggal",
    "Tipe",
    "Cakupan",
    "Deskripsi",
    "Kategori",
    "Nominal (IDR)",
    "Sumber Dana",
    "Dibayar Oleh",
    "Dicatat Oleh",
  ];

  const rows = transactions.map((tx) => {
    const dateStr = tx.occurred_on
      ? format(parseISO(tx.occurred_on), "yyyy-MM-dd")
      : "";
    const typeStr = tx.type === "income" ? "Pemasukan" : "Pengeluaran";
    const scopeStr = tx.scope === "personal" ? "Pribadi" : "Bersama";
    const catName = tx.category?.name || "Lainnya";
    const payerName = tx.payer_profile?.full_name || "Partner";
    const creatorName = tx.creator_profile?.full_name || "Partner";

    return [
      escapeCsvCell(dateStr),
      escapeCsvCell(typeStr),
      escapeCsvCell(scopeStr),
      escapeCsvCell(tx.description),
      escapeCsvCell(catName),
      escapeCsvCell(tx.amount),
      escapeCsvCell(tx.wallet_name || "-"),
      escapeCsvCell(payerName),
      escapeCsvCell(creatorName),
    ].join(",");
  });

  const csvContent = "\uFEFF" + [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = `${fileNamePrefix}-${format(new Date(), "yyyyMMdd")}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

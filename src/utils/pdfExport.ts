import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { format, parseISO } from "date-fns";
import {
  Category,
  CoupleMember,
  PartnerFinancialBreakdown,
  Transaction,
} from "@/types/database";
import { formatIDR } from "@/utils/currency";

export interface PdfReportData {
  title: string;
  coupleName: string;
  periodLabel: string;
  fileName: string;
  totalIncome: number;
  totalExpense: number;
  netCashFlow: number;
  partnerBreakdowns: PartnerFinancialBreakdown[];
  transactions: Transaction[];
  categories: Category[];
  members: CoupleMember[];
}

async function loadLogoBase64(): Promise<string | null> {
  if (typeof window === "undefined") return null;
  try {
    const res = await fetch("/mascots/capy-hold-love.png?v=2");
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

export type PdfDownloadResult =
  | "android_downloads"
  | "shared"
  | "apk_update_needed"
  | "browser";

export async function downloadCoupleReportPdf(
  data: PdfReportData
): Promise<PdfDownloadResult> {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;

  // Background cream tint on top
  doc.setFillColor(253, 248, 238);
  doc.rect(0, 0, pageWidth, 297, "F");

  // 1. CORAL HEADER BANNER
  doc.setFillColor(244, 122, 117); // d2-coral
  doc.setDrawColor(20, 20, 20);
  doc.setLineWidth(0.8);
  doc.roundedRect(margin, 12, contentWidth, 30, 4, 4, "FD");

  // Try embedding Capybara logo
  const logoData = await loadLogoBase64();
  if (logoData) {
    doc.setFillColor(255, 255, 255);
    doc.roundedRect(pageWidth - margin - 24, 15, 20, 20, 3, 3, "FD");
    doc.addImage(logoData, "PNG", pageWidth - margin - 22.5, 16.5, 17, 17);
  }

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text(`Melodi - ${data.title}`, margin + 5, 22);

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(`Ruang Pasangan: ${data.coupleName}`, margin + 5, 29);
  doc.text(`Periode: ${data.periodLabel}`, margin + 5, 35);

  // 2. THREE-COLUMN KPI BOXES (Pemasukan, Pengeluaran, Selisih)
  const boxGap = 4;
  const boxW = (contentWidth - boxGap * 2) / 3;
  const boxY = 48;
  const boxH = 22;

  const kpis = [
    {
      label: "TOTAL PEMASUKAN",
      value: formatIDR(data.totalIncome),
      rgb: [124, 232, 165] as [number, number, number], // Mint
    },
    {
      label: "TOTAL PENGELUARAN",
      value: formatIDR(data.totalExpense),
      rgb: [255, 168, 163] as [number, number, number], // Coral Light
    },
    {
      label: "SELISIH (NET)",
      value: formatIDR(data.netCashFlow),
      rgb: [255, 228, 107] as [number, number, number], // Butter
    },
  ];

  kpis.forEach((kpi, idx) => {
    const x = margin + idx * (boxW + boxGap);
    doc.setFillColor(...kpi.rgb);
    doc.setDrawColor(20, 20, 20);
    doc.setLineWidth(0.7);
    doc.roundedRect(x, boxY, boxW, boxH, 3, 3, "FD");

    doc.setTextColor(20, 20, 20);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.text(kpi.label, x + 3.5, boxY + 7);

    doc.setFontSize(11);
    doc.text(kpi.value, x + 3.5, boxY + 16);
  });

  // 3. PARTNER BREAKDOWN SECTION
  let currentY = boxY + boxH + 8;

  doc.setTextColor(20, 20, 20);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("Rincian Keuangan Per Partner (Dipisah)", margin, currentY);

  autoTable(doc, {
    startY: currentY + 3,
    margin: { left: margin, right: margin },
    head: [["Partner", "Pemasukan", "Pengeluaran", "Selisih (Net)", "Aktivitas"]],
    body: data.partnerBreakdowns.map((p) => [
      p.fullName,
      formatIDR(p.incomePaid),
      formatIDR(p.expensePaid),
      formatIDR(p.netCashFlow),
      `Bayar ${p.transactionsPaidCount}x | Catat ${p.transactionsLoggedCount}x`,
    ]),
    theme: "grid",
    headStyles: {
      fillColor: [20, 20, 20],
      textColor: [255, 255, 255],
      fontStyle: "bold",
      fontSize: 8.5,
    },
    bodyStyles: {
      fillColor: [255, 255, 255],
      textColor: [20, 20, 20],
      fontSize: 8.5,
      lineColor: [20, 20, 20],
      lineWidth: 0.3,
    },
    alternateRowStyles: {
      fillColor: [253, 248, 238],
    },
  });

  // 4. TRANSACTIONS SECTION - GROUPED BY PARTNER (DIPISAH)
  const afterPartnerY =
    (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable
      ?.finalY ?? currentY + 28;
  currentY = afterPartnerY + 10;

  // Build partner groups
  const partnerGroups: Array<{
    name: string;
    transactions: Transaction[];
    totalExpense: number;
    totalIncome: number;
  }> = [];

  if (data.members && data.members.length > 0) {
    data.members.forEach((m) => {
      const txs = data.transactions.filter((tx) => tx.paid_by === m.user_id);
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

    // Check for unassigned transactions
    const unassignedTxs = data.transactions.filter(
      (tx) => !data.members.some((m) => m.user_id === tx.paid_by)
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
    // Fallback if no members list
    partnerGroups.push({
      name: "Catatan Keuangan Pasangan",
      transactions: data.transactions,
      totalExpense: data.totalExpense,
      totalIncome: data.totalIncome,
    });
  }

  // Section Title
  doc.setTextColor(20, 20, 20);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text(
    `Daftar Transaksi Per Partner - Dipisah (${data.transactions.length} catatan)`,
    margin,
    currentY
  );
  currentY += 4;

  const headerPalette: Array<[number, number, number]> = [
    [223, 197, 254], // d2-lavender
    [255, 228, 107], // d2-butter
    [124, 232, 165], // d2-mint
  ];

  partnerGroups.forEach((group, gIdx) => {
    // If not enough room for banner + at least 2 rows (need ~35mm), start new page
    if (currentY > 245) {
      doc.addPage();
      doc.setFillColor(253, 248, 238);
      doc.rect(0, 0, pageWidth, 297, "F");
      currentY = 18;
    }

    const bannerColor = headerPalette[gIdx % headerPalette.length];

    // Partner Subheader Box
    doc.setFillColor(...bannerColor);
    doc.setDrawColor(20, 20, 20);
    doc.setLineWidth(0.6);
    doc.roundedRect(margin, currentY, contentWidth, 8, 2, 2, "FD");

    doc.setTextColor(20, 20, 20);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.text(
      `Catatan: ${group.name} (${group.transactions.length} transaksi)`,
      margin + 3,
      currentY + 5.5
    );

    const rightText = `Pengeluaran: ${formatIDR(
      group.totalExpense
    )}  |  Pemasukan: ${formatIDR(group.totalIncome)}`;
    doc.setFontSize(7.5);
    doc.setFont("helvetica", "normal");
    doc.text(rightText, pageWidth - margin - 3, currentY + 5.5, {
      align: "right",
    });

    currentY += 10;

    const txRows = group.transactions.map((tx) => {
      const cat =
        tx.category?.name ||
        data.categories.find((c) => c.id === tx.category_id)?.name ||
        "Lainnya";
      const dateStr = (() => {
        try {
          return format(parseISO(tx.occurred_on), "dd MMM yyyy");
        } catch {
          return tx.occurred_on;
        }
      })();

      return [
        dateStr,
        tx.type === "income" ? "Masuk" : "Keluar",
        cat,
        tx.description || "-",
        `${tx.type === "income" ? "+" : "-"}${formatIDR(tx.amount)}`,
      ];
    });

    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      head: [["Tanggal", "Tipe", "Kategori", "Deskripsi", "Nominal"]],
      body:
        txRows.length > 0
          ? txRows
          : [
              [
                "-",
                "-",
                "-",
                `Belum ada transaksi tercatat atas nama ${group.name}`,
                "Rp0",
              ],
            ],
      theme: "grid",
      headStyles: {
        fillColor: [30, 30, 30],
        textColor: [255, 255, 255],
        fontStyle: "bold",
        fontSize: 8,
        lineColor: [20, 20, 20],
        lineWidth: 0.3,
      },
      bodyStyles: {
        fillColor: [255, 255, 255],
        textColor: [20, 20, 20],
        fontSize: 7.8,
        lineColor: [20, 20, 20],
        lineWidth: 0.25,
      },
      columnStyles: {
        4: { halign: "right", fontStyle: "bold" },
      },
      didParseCell: (hookData) => {
        if (hookData.section === "body" && hookData.column.index === 1) {
          const val = String(hookData.cell.raw || "");
          if (val === "Masuk") {
            hookData.cell.styles.textColor = [13, 122, 62];
            hookData.cell.styles.fontStyle = "bold";
          } else if (val === "Keluar") {
            hookData.cell.styles.textColor = [184, 50, 45];
            hookData.cell.styles.fontStyle = "bold";
          }
        }
      },
    });

    const finalY =
      (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable
        ?.finalY ?? currentY + 25;
    currentY = finalY + 8;
  });

  // Footer on all pages
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(100, 96, 90);
    doc.text(
      `Melodi • Two People, One Financial Journey • Dicetak ${format(
        new Date(),
        "dd MMM yyyy HH:mm"
      )}`,
      margin,
      290
    );
    doc.text(`Halaman ${i} dari ${pageCount}`, pageWidth - margin, 290, {
      align: "right",
    });
  }

  const fullFileName = `${data.fileName}.pdf`;

  // 1. Inside Melodi.apk Android WebView (v1.5.0+): save directly to Downloads folder via native bridge
  const androidBridge =
    typeof window !== "undefined"
      ? (
          window as Window & {
            MelodiAndroid?: {
              saveBase64File?: (
                fileName: string,
                mimeType: string,
                base64Data: string
              ) => boolean;
            };
          }
        ).MelodiAndroid
      : undefined;

  if (androidBridge?.saveBase64File) {
    const dataUri = doc.output("datauristring");
    const saved = androidBridge.saveBase64File(
      fullFileName,
      "application/pdf",
      dataUri
    );
    if (saved) return "android_downloads";
  }

  // 2. Mobile Web Share fallback (for older APK WebView or iOS/Android browsers that block blob download)
  if (
    typeof window !== "undefined" &&
    androidBridge &&
    typeof navigator !== "undefined" &&
    typeof navigator.share === "function"
  ) {
    try {
      const pdfBlob = doc.output("blob");
      const pdfFile = new File([pdfBlob], fullFileName, {
        type: "application/pdf",
      });
      if (
        typeof navigator.canShare === "function" &&
        navigator.canShare({ files: [pdfFile] })
      ) {
        await navigator.share({
          files: [pdfFile],
          title: `Melodi - ${data.title}`,
        });
        return "shared";
      }
    } catch {
      // Fall through to standard browser download
    }
  }

  // 3. Standard browser download
  doc.save(fullFileName);
  return androidBridge ? "apk_update_needed" : "browser";
}

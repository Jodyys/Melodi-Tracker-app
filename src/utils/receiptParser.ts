import { Category, TransactionType } from "@/types/database";
import { format } from "date-fns";

export interface ParsedReceiptData {
  type: TransactionType;
  amount: number;
  description: string;
  categoryId?: string;
  categoryName?: string;
  date?: string; // yyyy-MM-dd
  confidence: number;
  rawText: string;
  detectedBankOrMerchant?: string;
}

function cleanRecipientName(raw: string): string {
  // Cut off metadata junk keywords that often follow recipient name on Indonesian receipts / QRIS
  const cutPattern =
    /(?:pengakuisisi|acquirer|nmid|terminal|id\s*transaksi|no\b|ref\b|biller|merchant\s*id|waktu|tanggal|pt\b|cv\b|rekening|nominal)/i;
  const cutIdx = raw.search(cutPattern);
  let cleaned = cutIdx !== -1 ? raw.slice(0, cutIdx) : raw;

  // Clean trailing punctuation, colons, slashes, dashes
  let endIdx = cleaned.length;
  while (endIdx > 0 && ":-_/.,|".includes(cleaned[endIdx - 1])) endIdx--;
  cleaned = cleaned.slice(0, endIdx).trim();

  // If text is ALL CAPS, convert to nice readable Title Case (e.g. PENITIPAN MOTOR SI ABAH -> Penitipan Motor Si Abah)
  if (cleaned.length > 3 && cleaned === cleaned.toUpperCase()) {
    cleaned = cleaned
      .toLowerCase()
      .replace(/(?:^|\s|-|\/)\S/g, (l) => l.toUpperCase());
  }

  return cleaned.trim();
}

function cleanAmountString(str: string): number {
  // Strip trailing cents ,00 or .00 (e.g. 250.000,00 -> 250.000)
  let s = str.trim().replace(/[.,]00\b/g, "");
  // Replace OCR letter 'O'/'o' with '0' inside numeric contexts
  s = s.replace(/(?<=\d)[oO]|[oO](?=\d)/g, "0");
  // Keep only digits
  const numOnly = s.replace(/\D/g, "");
  return Number.parseInt(numOnly, 10) || 0;
}

/**
 * Smart Regex Parser for Indonesian M-Banking, E-Wallets & Retail Receipts
 * Supports:
 * - BCA (m-BCA, myBCA, KlikBCA)
 * - Mandiri (Livin' by Mandiri)
 * - BRI (BRImo)
 * - BNI (BNI Mobile Banking)
 * - E-Wallets: GoPay, OVO, DANA, ShopeePay
 * - QRIS Receipts
 * - Retail / Supermarket Struk: Indomaret, Alfamart, Restaurant Bills
 */
export function parseReceiptText(
  rawText: string,
  categories: Category[]
): ParsedReceiptData {
  const text = rawText.replace(/\r\n/g, "\n");
  const lines = text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  let detectedType: TransactionType = "expense";
  let detectedAmount = 0;
  let detectedMerchant = "";
  let detectedDate: string | undefined = undefined;
  let detectedCategory: Category | undefined = undefined;
  let confidence = 0.5;

  const lowerText = text.toLowerCase();

  // 1. Detect Bank or Merchant / App
  const bankPatterns: Array<{ name: string; regex: RegExp; defaultCategoryName: string }> = [
    { name: "BCA", regex: /\b(bca|klikbca|mybca|bank central asia)\b/i, defaultCategoryName: "Bills" },
    { name: "Bank Jago", regex: /\b(jago|bank jago|kantong jago)\b/i, defaultCategoryName: "Bills" },
    { name: "Permata Bank", regex: /\b(permata\s*bank|bank\s*permata|permata)\b/i, defaultCategoryName: "Bills" },
    { name: "CIMB Niaga", regex: /\b(cimb|octo\s*mobile|niaga)\b/i, defaultCategoryName: "Bills" },
    { name: "Jenius", regex: /\b(jenius|btpn)\b/i, defaultCategoryName: "Bills" },
    { name: "SeaBank", regex: /\b(seabank|sea bank)\b/i, defaultCategoryName: "Bills" },
    { name: "Blu BCA", regex: /\b(blu|bca digital)\b/i, defaultCategoryName: "Bills" },
    { name: "Mandiri", regex: /\b(mandiri|livin|bank mandiri)\b/i, defaultCategoryName: "Bills" },
    { name: "BRI", regex: /\b(bri|brimo|bank rakyat indonesia)\b/i, defaultCategoryName: "Bills" },
    { name: "BNI", regex: /\b(bni|bni mobile|bank negara indonesia)\b/i, defaultCategoryName: "Bills" },
    { name: "BSI", regex: /\b(bsi|bank syariah indonesia)\b/i, defaultCategoryName: "Bills" },
    { name: "GoPay", regex: /\b(gopay|gojek)\b/i, defaultCategoryName: "Food & Drinks" },
    { name: "OVO", regex: /\b(ovo)\b/i, defaultCategoryName: "Food & Drinks" },
    { name: "DANA", regex: /\b(dana)\b/i, defaultCategoryName: "Bills" },
    { name: "ShopeePay", regex: /\b(shopeepay|shopee)\b/i, defaultCategoryName: "Shopping" },
    { name: "QRIS", regex: /\b(qris|quick response code)\b/i, defaultCategoryName: "Food & Drinks" },
    { name: "Indomaret", regex: /\bindomaret\b/i, defaultCategoryName: "Groceries" },
    { name: "Alfamart", regex: /\b(alfamart|alfamidi)\b/i, defaultCategoryName: "Groceries" },
    { name: "Starbucks", regex: /\bstarbucks\b/i, defaultCategoryName: "Food & Drinks" },
    { name: "Kopi Kenangan", regex: /\bkopi kenangan\b/i, defaultCategoryName: "Food & Drinks" },
    { name: "PLN / Listrik", regex: /\b(pln|token listrik|pascabayar pln)\b/i, defaultCategoryName: "Bills" },
    { name: "PDAM / Air", regex: /\b(pdam|tagihan air)\b/i, defaultCategoryName: "Bills" },
    { name: "Telkomsel / Pulsa", regex: /\b(telkomsel|indosat|xl|tri|smartfren|pulsa|paket data)\b/i, defaultCategoryName: "Bills" },
  ];

  for (const b of bankPatterns) {
    if (b.regex.test(text)) {
      detectedMerchant = b.name;
      detectedCategory = categories.find((c) =>
        c.name.toLowerCase().includes(b.defaultCategoryName.toLowerCase())
      );
      confidence += 0.15;
      break;
    }
  }

  // 2. Detect Transaction Direction (Income vs Expense)
  const incomeKeywords = [
    "transfer masuk",
    "dana masuk",
    "uang masuk",
    "kredit",
    "cr",
    "received",
    "incoming transfer",
    "gaji",
    "payroll",
    "salary",
    "cashback",
  ];

  const expenseKeywords = [
    "uang berhasil dikirim",
    "berhasil dikirim",
    "transfer berhasil",
    "pembayaran berhasil",
    "transaksi berhasil",
    "pembayaran qris",
    "berhasil transfer",
    "berhasil",
    "sukses",
    "debit",
    "db",
    "total pembayaran",
    "total belanja",
    "total bayar",
    "grand total",
    "total tagihan",
    "jumlah bayar",
    "harga",
    "bayar",
  ];

  if (incomeKeywords.some((k) => lowerText.includes(k))) {
    detectedType = "income";
    confidence += 0.15;
  } else if (expenseKeywords.some((k) => lowerText.includes(k))) {
    detectedType = "expense";
    confidence += 0.15;
  }

  // 3. Intelligent Multi-Stage Amount Extraction
  // Filters out reference numbers, account numbers, timestamps, and fees
  const lineOnlyBlacklistRegex = /\b(ref|reff|rekening|rek|no\.|nomor|id\s*transaksi|biller|terminal|stan|rrn|kode|trace|phone|telepon|hp|ovo\s*id|va\b|virtual\s*account)\b/i;
  const adminFeeRegex = /\b(biaya\s*admin|biaya\s*transaksi|admin\s*fee|promo|diskon|potongan|cashback)\b/i;
  const totalHighlightRegex = /\b(total\s*bayar|total\s*pembayaran|grand\s*total|total\s*tagihan|jumlah\s*bayar|nominal\s*transaksi|total\s*transaksi)\b/i;
  const generalAmountIndicatorRegex = /\b(total|nominal|jumlah|harga|sebesar|transfer|bayar|pembayaran|kirim|qris|subtotal|belanja)\b/i;

  // Tolerate OCR quirks: "Rp 20.000", "Rp:20.000", "R p 20.000", "Rp20.00O", "Rp20.000,-", "-Rp20.000"
  const rpRegex = /(?:[rfb]? ?p\.?|idr|kd|rd|pp) ?[:.]? ?([0-9oO]{1,3}(?:[., ][0-9oO]{3}){1,4}(?:[.,]00)?|[0-9oO]{4,12})(?:,-)?/gi;
  const plainDottedNumberRegex = /\b([1-9][0-9]{0,2}(?:[.,][0-9oO]{3})+(?:[.,]00)?)\b/g;
  const spacedThousandRegex = /\b([1-9][0-9]{0,2}\s[0-9oO]{3}(?:\s[0-9oO]{3})*)\b/g;

  interface CandidateAmount {
    val: number;
    score: number;
    line: string;
  }

  const candidates: CandidateAmount[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const prevLine = i > 0 ? lines[i - 1] : "";

    const hasExplicitRpOnLine = /(?:r\s*p\.?|idr)/i.test(line);
    // Only skip a blacklisted line if it does NOT contain an explicit "Rp"/"IDR" amount
    if (lineOnlyBlacklistRegex.test(line) && !hasExplicitRpOnLine) {
      continue;
    }

    const lineMatches: Array<{ raw: string; isExplicitRp: boolean }> = [];
    for (const m of Array.from(line.matchAll(rpRegex))) {
      if (m[1]) lineMatches.push({ raw: m[1], isExplicitRp: true });
    }
    if (lineMatches.length === 0) {
      for (const m of Array.from(line.matchAll(plainDottedNumberRegex))) {
        if (m[1]) lineMatches.push({ raw: m[1], isExplicitRp: false });
      }
    }

    for (const { raw, isExplicitRp } of lineMatches) {
      const val = cleanAmountString(raw);

      // Reasonable financial amount range: Rp 1.000 to Rp 500.000.000
      if (val >= 1000 && val <= 500_000_000) {
        let score = 50;

        // Bonus for explicit final payment keywords
        if (totalHighlightRegex.test(line) || totalHighlightRegex.test(prevLine)) {
          score += 65;
        } else if (
          generalAmountIndicatorRegex.test(line) ||
          generalAmountIndicatorRegex.test(prevLine)
        ) {
          score += 45;
        }

        if (isExplicitRp) {
          score += 35;
        }

        // Mild penalty if blacklisted keyword shares the same OCR line
        if (lineOnlyBlacklistRegex.test(line)) {
          score -= 20;
        }

        // Heavy penalty for admin fee / discount rows (unless that's the only thing)
        if (adminFeeRegex.test(line) || adminFeeRegex.test(prevLine)) {
          score -= 70;
        }

        // Heuristic: If number looks like a phone number (e.g. 0812..., 628...) or reference ID
        if (/^(08|628|\+62)/.test(raw.trim()) || String(val).length > 10) {
          score -= 90;
        }

        candidates.push({ val, score, line });
      }
    }
  }

  // Fallback 1: Multi-line keyword + amount regex
  if (candidates.length === 0) {
    const multiLineRegex = /(?:total|nominal|jumlah|bayar|sebesar|qris|ovo|gopay|dana)[\s\S]{0,40}?(?:r ?p\.?|idr)? ?[:.]? ?([0-9oO]{1,3}(?:[., ][0-9oO]{3}){1,4}(?:[.,]00)?|[0-9oO]{4,12})/i;
    const multiMatch = text.match(multiLineRegex);
    if (multiMatch && multiMatch[1]) {
      const val = cleanAmountString(multiMatch[1]);
      if (val >= 1000 && val <= 500_000_000) {
        candidates.push({ val, score: 60, line: multiMatch[0] });
      }
    }
  }

  // Fallback 2: Global scan for any formatted Rp / dotted or spaced thousand number in the whole OCR text
  if (candidates.length === 0) {
    for (const m of Array.from(text.matchAll(plainDottedNumberRegex))) {
      const val = cleanAmountString(m[1]);
      if (val >= 1000 && val <= 500_000_000 && !/^(08|628)/.test(m[1])) {
        candidates.push({ val, score: 40, line: m[0] });
      }
    }
  }
  if (candidates.length === 0) {
    for (const m of Array.from(text.matchAll(spacedThousandRegex))) {
      const val = cleanAmountString(m[1]);
      if (val >= 1000 && val <= 500_000_000 && !/^(08|628)/.test(m[1])) {
        candidates.push({ val, score: 35, line: m[0] });
      }
    }
  }

  if (candidates.length > 0) {
    // Pick the highest scoring candidate
    candidates.sort((a, b) => b.score - a.score);
    detectedAmount = candidates[0].val;
    if (candidates[0].score >= 80) {
      confidence += 0.25;
    } else {
      confidence += 0.15;
    }
  }

  // 4. Extract Date
  const dateRegex = /\b([0-3]?[0-9])[\/\-]([0-1]?[0-9])[\/\-](20[2-3][0-9])\b/;
  const dateTextRegex = /\b([0-3]?[0-9])\s+(jan|feb|mar|apr|mei|may|jun|jul|agu|aug|sep|okt|oct|nov|des|dec)[a-z]*\s+(20[2-3][0-9])\b/i;

  const dateMatch = text.match(dateRegex);
  if (dateMatch) {
    const d = dateMatch[1].padStart(2, "0");
    const m = dateMatch[2].padStart(2, "0");
    const y = dateMatch[3];
    detectedDate = `${y}-${m}-${d}`;
  } else {
    const textDateMatch = text.match(dateTextRegex);
    if (textDateMatch) {
      const d = textDateMatch[1].padStart(2, "0");
      const monthMap: Record<string, string> = {
        jan: "01", feb: "02", mar: "03", apr: "04", mei: "05", may: "05",
        jun: "06", jul: "07", agu: "08", aug: "08", sep: "09", okt: "10",
        oct: "10", nov: "11", des: "12", dec: "12",
      };
      const mStr = textDateMatch[2].toLowerCase().slice(0, 3);
      const m = monthMap[mStr] || "01";
      const y = textDateMatch[3];
      detectedDate = `${y}-${m}-${d}`;
    }
  }

  // 5. Generate Concise & Readable Description
  let description = "";
  let cleanRecipient = "";

  const recipientMatch = text.match(
    /\b(?:ke|penerima|tujuan|kepada|transfer to|merchant|nama merchant|nama toko)\b\s*:?\s*([a-zA-Z0-9\s.,&'-]{3,60})/i
  );

  if (recipientMatch && recipientMatch[1]) {
    cleanRecipient = cleanRecipientName(recipientMatch[1]);
  }

  if (cleanRecipient) {
    if (detectedType === "income") {
      description = `Dari ${cleanRecipient}`;
    } else {
      if (detectedMerchant === "GoPay" || detectedMerchant === "QRIS") {
        description = `QRIS GoPay ke ${cleanRecipient}`;
      } else if (
        detectedMerchant &&
        cleanRecipient.toLowerCase() !== detectedMerchant.toLowerCase()
      ) {
        description = `Transfer ${detectedMerchant} ke ${cleanRecipient}`;
      } else {
        description = `Transfer ke ${cleanRecipient}`;
      }
    }
  } else if (detectedMerchant) {
    if (detectedMerchant === "Indomaret" || detectedMerchant === "Alfamart") {
      description = `Belanja di ${detectedMerchant}`;
    } else if (detectedMerchant === "GoPay" || detectedMerchant === "QRIS") {
      description = `QRIS ${detectedMerchant}`;
    } else {
      description =
        detectedType === "income"
          ? `Pemasukan via ${detectedMerchant}`
          : `Pembayaran ${detectedMerchant}`;
    }
  } else {
    description =
      detectedType === "income"
        ? "Pemasukan dari Bukti Transfer"
        : "Pengeluaran dari Struk / QRIS";
  }

  // 6. Smart Specific Category Inference from Text / Note
  const categoryKeywords: Array<{ categoryName: string; regex: RegExp }> = [
    {
      categoryName: "Bills",
      regex: /\b(iuran|kebersihan|keamanan|sampah|rt|rw|ipl|lingkungan|listrik|pln|token|pdam|air|wifi|internet|indihome|kontrakan|kos|tagihan|bpjs|pajak|pulsa|paket data)\b/i,
    },
    {
      categoryName: "Food & Drinks",
      regex: /\b(kopi|coffee|cafe|resto|restaurant|warung|makan|minum|bakso|mie|ayam|nasi|sushi|pizza|burger|mcd|kfc|hokben|gofood|grabfood|shopeefood)\b/i,
    },
    {
      categoryName: "Groceries",
      regex: /\b(indomaret|alfamart|alfamidi|superindo|hypermart|sayur|buah|beras|telur|sembako|pasar)\b/i,
    },
    {
      categoryName: "Transportation",
      regex: /\b(bensin|pertamina|shell|spbu|parkir|tol|gojek|goride|gocar|grab|grabcar|ojol|kereta|krl|mrt|transjakarta)\b/i,
    },
    {
      categoryName: "Shopping",
      regex: /\b(shopee|tokopedia|tiktok shop|lazada|mall|baju|celana|sepatu|fashion|skincare|belanja)\b/i,
    },
    {
      categoryName: "Salary",
      regex: /\b(gaji|payroll|salary|upah|honor|bonus|tunjangan)\b/i,
    },
    {
      categoryName: "Entertainment",
      regex: /\b(bioskop|cinema|xxi|cgv|netflix|spotify|game|steam|konser|wisata)\b/i,
    },
  ];

  // Specific content keyword matching overrides default bank category
  for (const item of categoryKeywords) {
    if (item.regex.test(lowerText) || item.regex.test(description.toLowerCase())) {
      const matchCat = categories.find((c) =>
        c.name.toLowerCase().includes(item.categoryName.toLowerCase())
      );
      if (matchCat) {
        detectedCategory = matchCat;
        break;
      }
    }
  }

  // Fallback category if not matched
  if (!detectedCategory) {
    if (detectedType === "income") {
      detectedCategory = categories.find((c) => c.type === "income");
    } else {
      detectedCategory =
        categories.find((c) => c.type === "expense" && c.name === "Bills") ||
        categories.find((c) => c.type === "expense");
    }
  }

  return {
    type: detectedType,
    amount: detectedAmount,
    description,
    categoryId: detectedCategory?.id,
    categoryName: detectedCategory?.name,
    date: detectedDate || format(new Date(), "yyyy-MM-dd"),
    confidence: Math.min(0.98, confidence),
    rawText,
    detectedBankOrMerchant: detectedMerchant || undefined,
  };
}

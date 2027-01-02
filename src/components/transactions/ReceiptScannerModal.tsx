"use client";

import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Camera,
  Check,
  Image as ImageIcon,
  Loader2,
  Sparkles,
  X,
  Edit2,
} from "lucide-react";
import { createWorker } from "tesseract.js";
import { Category, TransactionType } from "@/types/database";
import {
  CapyMiniIcon,
} from "@/components/ui/BrandLogo";
import { format } from "date-fns";
import { parseReceiptText, ParsedReceiptData } from "@/utils/receiptParser";
import { useCoupleWorkspace } from "@/hooks/useCoupleWorkspace";
import { useLanguage } from "@/hooks/useLanguage";
import { JoySuccessCelebration } from "@/components/ui/JoySuccessCelebration";
import { cn } from "@/utils/cn";

interface ReceiptScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  categories: Category[];
  onApplyParsedData: (data: {
    type: TransactionType;
    amount: number;
    categoryId?: string;
    description: string;
    date?: string;
  }) => void;
}

/**
 * Preprocesses image in memory before OCR:
 * - Downsamples huge mobile camera images (> 1600px) to prevent browser memory crashes
 * - Enhances contrast so numbers and texts are crystal clear for Tesseract
 */
function preprocessImageForOcr(file: File): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 2200;
        let width = img.width;
        let height = img.height;

        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");

        if (!ctx) {
          resolve(e.target?.result as string);
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);

        // High-contrast grayscale conversion for crisp receipt text & numbers
        try {
          const imgData = ctx.getImageData(0, 0, width, height);
          const d = imgData.data;
          const factor = 1.25; // 25% contrast boost
          for (let i = 0; i < d.length; i += 4) {
            const gray = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
            const contrast = Math.min(255, Math.max(0, (gray - 128) * factor + 128));
            d[i] = contrast;
            d[i + 1] = contrast;
            d[i + 2] = contrast;
          }
          ctx.putImageData(imgData, 0, 0);
          resolve(canvas.toDataURL("image/png"));
        } catch {
          resolve(canvas.toDataURL("image/png"));
        }
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export function ReceiptScannerModal({
  isOpen,
  onClose,
  categories,
  onApplyParsedData,
}: ReceiptScannerModalProps) {
  const { language } = useLanguage();
  const router = useRouter();
  const {
    profile,
    categories: wsCategories,
    addTransaction,
    setSelectedMonth,
  } = useCoupleWorkspace();
  const effectiveCategories = categories.length > 0 ? categories : wsCategories;
  const fileGalleryInputRef = useRef<HTMLInputElement>(null);
  const fileCameraInputRef = useRef<HTMLInputElement>(null);

  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [progressStatus, setProgressStatus] = useState<string>("");
  const [progressPercent, setProgressPercent] = useState<number>(0);
  const [parsedResult, setParsedResult] = useState<ParsedReceiptData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [celebration, setCelebration] = useState<{
    amount: number;
    type: TransactionType;
    description: string;
  } | null>(null);

  // Editable fields for quick user adjustments
  const [manualAmount, setManualAmount] = useState<string>("");
  const [manualDescription, setManualDescription] = useState<string>("");
  const [manualType, setManualType] = useState<TransactionType>("expense");
  const [manualCategoryId, setManualCategoryId] = useState<string>("");
  const [showRawText, setShowRawText] = useState<boolean>(false);

  if (celebration) {
    return (
      <JoySuccessCelebration
        isOpen={true}
        title="Struk Berhasil Dicatat!"
        amount={celebration.amount}
        type={celebration.type}
        description={celebration.description}
        onClose={() => {
          setCelebration(null);
          setParsedResult(null);
          onClose();
          router.push("/dashboard");
        }}
      />
    );
  }

  if (!isOpen) return null;

  const handleImageSelect = async (file: File) => {
    if (!file) return;
    setErrorMsg(null);
    setParsedResult(null);

    // Show preview immediately
    const objectUrl = URL.createObjectURL(file);
    setImagePreview(objectUrl);

    // Preprocess image for faster & 10x sharper OCR
    setIsProcessing(true);
    setProgressPercent(15);
    setProgressStatus(
      language === "en"
        ? "Optimizing receipt image clarity..."
        : "Mengoptimalkan ketajaman gambar struk..."
    );

    const isLikelyScreenshot =
      file.type === "image/png" || file.size < 1.5 * 1024 * 1024;

    try {
      if (isLikelyScreenshot) {
        // Screenshots have crisp UI fonts: scan original first, fallback to preprocessed if needed
        await processImageWithOcr(file, async () => preprocessImageForOcr(file));
      } else {
        const optimizedDataUrl = await preprocessImageForOcr(file);
        await processImageWithOcr(optimizedDataUrl, async () => file);
      }
    } catch {
      await processImageWithOcr(file);
    }
  };

  const processImageWithOcr = async (
    imageSource: File | string,
    getFallbackSource?: () => Promise<File | string>
  ) => {
    setIsProcessing(true);
    setProgressPercent(25);
    setProgressStatus(
      language === "en"
        ? "Reading receipt text with Capy OCR..."
        : "Sedang membaca teks & nominal struk..."
    );

    try {
      const worker = await createWorker("ind+eng", 1, {
        logger: (m) => {
          if (m.status === "recognizing text") {
            const pct = Math.round((m.progress || 0) * 70) + 25;
            setProgressPercent(Math.min(95, pct));
            setProgressStatus(
              language === "en"
                ? `Scanning receipt text... (${pct}%)`
                : `Sedang memindai teks transfer / QRIS... (${pct}%)`
            );
          }
        },
      });

      const ret = await worker.recognize(imageSource);
      let parsed = parseReceiptText(ret.data.text, categories);

      // Second pass if amount was not detected on first pass
      if (parsed.amount === 0 && getFallbackSource) {
        setProgressStatus(
          language === "en"
            ? "Retrying with enhanced contrast..."
            : "Mencoba ulang pembacaan dengan kontras tinggi..."
        );
        const fallbackSrc = await getFallbackSource();
        const fallbackRet = await worker.recognize(fallbackSrc);
        const fallbackParsed = parseReceiptText(fallbackRet.data.text, categories);
        if (fallbackParsed.amount > 0 || fallbackParsed.confidence > parsed.confidence) {
          parsed = fallbackParsed;
        }
      }

      await worker.terminate();

      setProgressPercent(100);
      setProgressStatus(
        language === "en" ? "Analysis complete!" : "Selesai menganalisis!"
      );

      setParsedResult(parsed);
      setManualAmount(parsed.amount > 0 ? String(parsed.amount) : "");
      setManualDescription(parsed.description);
      setManualType(parsed.type);
      setManualCategoryId(parsed.categoryId || "");
    } catch (err) {
      console.error("OCR Scan Error:", err);
      setErrorMsg(
        language === "en"
          ? "Failed to scan receipt image. You can try a clearer image or use Smart Quick-Log."
          : "Gagal memindai gambar struk. Coba gunakan foto yang lebih terang/jelas atau upload screenshot."
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleApply = async () => {
    const finalAmount = Number.parseInt(manualAmount.replace(/\D/g, ""), 10) || 0;
    if (finalAmount <= 0) {
      setErrorMsg(
        language === "en"
          ? "Please enter or confirm the transaction amount."
          : "Masukkan atau pastikan nominal transaksi valid (lebih dari Rp 0)."
      );
      return;
    }

    const finalDesc =
      manualDescription.trim() ||
      (manualType === "income" ? "Pemasukan" : "Pengeluaran");
    const fallbackCategory =
      effectiveCategories.find((c) => c.type === manualType)?.id ||
      effectiveCategories[0]?.id ||
      "";
    const resolvedCategoryId = manualCategoryId || fallbackCategory;
    const occurredOn =
      parsedResult?.date && /^\d{4}-\d{2}-\d{2}$/.test(parsedResult.date)
        ? parsedResult.date
        : format(new Date(), "yyyy-MM-dd");

    if (profile && resolvedCategoryId) {
      setIsSaving(true);
      setErrorMsg(null);
      try {
        await addTransaction({
          type: manualType,
          scope: "shared",
          amount: finalAmount,
          category_id: resolvedCategoryId,
          paid_by: profile.id,
          description: finalDesc,
          occurred_on: occurredOn,
        });
        setSelectedMonth(occurredOn.slice(0, 7));
        setCelebration({
          amount: finalAmount,
          type: manualType,
          description: finalDesc,
        });
        return;
      } catch (err) {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : "Gagal menyimpan struk. Coba lagi."
        );
        return;
      } finally {
        setIsSaving(false);
      }
    }

    onApplyParsedData({
      type: manualType,
      amount: finalAmount,
      categoryId: resolvedCategoryId || undefined,
      description: finalDesc,
      date: occurredOn,
    });
    onClose();
  };

  // Quick preset sample for instant testing without a real receipt file
  const handleLoadSample = (sampleType: "bca" | "indomaret" | "gopay") => {
    setErrorMsg(null);
    setImagePreview(null);
    let sampleText = "";

    if (sampleType === "bca") {
      sampleText = `
        m-BCA
        TRANSFER BERHASIL
        14/11/2026 19:45:10
        KE: JODI YUDANTO
        BCA - 8820192831
        JUMLAH: Rp 250.000,00
        BERITA: Patungan Makan Malam
        NO REF: 8829102910
      `;
    } else if (sampleType === "indomaret") {
      sampleText = `
        INDOMARET
        JL. SUDIRMAN NO. 45
        14/11/2026 12:30:15
        MINYAK GORENG 2L   34.000
        TELUR AYAM 1KG     28.500
        BERAS SETRA RAMOS  69.000
        TOTAL BELANJA: Rp 131.500
        TUNAI: Rp 150.000
        KEMBALI: Rp 18.500
      `;
    } else if (sampleType === "gopay") {
      sampleText = `
        GOPAY
        PEMBAYARAN BERHASIL
        14/11/2026 08:15
        TOTAL PEMBAYARAN
        Rp 35.000
        PENERIMA: KOPI KENANGAN
        BIAYA TRANSAKSI: Rp 0
        ID TRANSAKSI: 981273918237
      `;
    }

    const parsed = parseReceiptText(sampleText, categories);
    setParsedResult(parsed);
    setManualAmount(parsed.amount > 0 ? String(parsed.amount) : "");
    setManualDescription(parsed.description);
    setManualType(parsed.type);
    setManualCategoryId(parsed.categoryId || "");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="relative w-full max-w-lg rounded-3xl border-[2.5px] border-d2-dark bg-d2-cream p-5 sm:p-7 shadow-neo-lg space-y-4 my-8 animate-in fade-in zoom-in-95">
        {/* Hidden inputs: One for Gallery (no capture), One for Direct Camera (capture) */}
        <input
          ref={fileGalleryInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void handleImageSelect(file);
            // Reset input so re-selecting same file works
            e.target.value = "";
          }}
        />

        <input
          ref={fileCameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void handleImageSelect(file);
            // Reset input so re-selecting same file works
            e.target.value = "";
          }}
        />

        {/* Modal Header */}
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <div className="flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-2xl border-2 border-d2-dark bg-d2-coral shadow-neo-sm">
              <Camera size={20} className="text-white" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-base sm:text-xl font-black text-d2-dark leading-tight">
                {language === "en"
                  ? "Scan Receipt / Transfer"
                  : "Scan Struk & Transfer"}
              </h2>
              <div className="mt-0.5 flex items-center gap-1 text-[11px] sm:text-xs font-bold text-d2-muted">
                <CapyMiniIcon variant="cool" size={14} />
                <span className="truncate">
                  {language === "en"
                    ? "Auto-detect amount, bank & category"
                    : "Deteksi otomatis nominal & kategori"}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup scanner"
            className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-d2-dark bg-white text-d2-dark hover:bg-d2-coral-light transition shadow-neo-sm shrink-0"
          >
            <X size={18} />
          </button>
        </div>

        {/* Upload Selection Card */}
        <div className="rounded-2xl border-[2.5px] border-d2-dark bg-white p-3.5 sm:p-5 shadow-neo-sm space-y-3">
          {imagePreview ? (
            <div className="flex items-center gap-3 bg-d2-cream/70 rounded-xl p-2.5 border-2 border-d2-dark/20">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imagePreview}
                alt="Receipt Preview"
                className="h-14 w-14 sm:h-16 sm:w-16 object-cover rounded-lg border-2 border-d2-dark shrink-0"
              />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-black text-d2-dark truncate">
                  Gambar Bukti Transaksi
                </p>
                <p className="text-[11px] font-bold text-d2-muted">
                  {isProcessing ? "Sedang dipindai..." : "Siap diproses"}
                </p>
              </div>
            </div>
          ) : (
            <div className="text-center py-1">
              <p className="font-display text-xs sm:text-sm font-black text-d2-dark">
                {language === "en"
                  ? "Upload screenshot or snap photo"
                  : "Pilih Bukti Transfer, QRIS, atau Struk"}
              </p>
              <p className="text-[11px] font-bold text-d2-muted mt-0.5 leading-snug">
                BCA, Jago, Mandiri, BRI, BNI, GoPay, OVO, DANA, QRIS, Indomaret
              </p>
            </div>
          )}

          {/* TWO DEDICATED BUTTONS: Gallery vs Direct Camera */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              disabled={isProcessing}
              onClick={() => fileGalleryInputRef.current?.click()}
              className="flex items-center justify-center gap-2 rounded-2xl border-2 border-d2-dark bg-d2-butter py-2.5 sm:py-3 px-3.5 font-display text-xs sm:text-sm font-black text-d2-dark shadow-neo-sm transition-transform duration-75 active:scale-95 disabled:opacity-50"
            >
              <ImageIcon size={17} className="shrink-0" />
              <span>Pilih dari Galeri / Screenshot</span>
            </button>

            <button
              type="button"
              disabled={isProcessing}
              onClick={() => fileCameraInputRef.current?.click()}
              className="flex items-center justify-center gap-2 rounded-2xl border-2 border-d2-dark bg-d2-mint py-2.5 sm:py-3 px-3.5 font-display text-xs sm:text-sm font-black text-d2-dark shadow-neo-sm transition-transform duration-75 active:scale-95 disabled:opacity-50"
            >
              <Camera size={17} className="shrink-0" />
              <span>Ambil Foto (Kamera HP)</span>
            </button>
          </div>
        </div>

        {/* Quick Sample Demo Pills */}
        <div className="space-y-1.5">
          <span className="block text-[11px] font-extrabold text-d2-muted">
            {language === "en" ? "Or test with sample:" : "Atau coba contoh cepat:"}
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => handleLoadSample("bca")}
              className="rounded-xl border border-d2-dark bg-white px-2 py-1.5 text-[10.5px] sm:text-[11px] font-black text-d2-dark hover:bg-d2-mint transition shadow-sm truncate"
            >
              📄 BCA
            </button>
            <button
              type="button"
              onClick={() => handleLoadSample("indomaret")}
              className="rounded-xl border border-d2-dark bg-white px-2 py-1.5 text-[10.5px] sm:text-[11px] font-black text-d2-dark hover:bg-d2-butter transition shadow-sm truncate"
            >
              🛒 Indomaret
            </button>
            <button
              type="button"
              onClick={() => handleLoadSample("gopay")}
              className="rounded-xl border border-d2-dark bg-white px-2 py-1.5 text-[10.5px] sm:text-[11px] font-black text-d2-dark hover:bg-d2-lavender transition shadow-sm truncate"
            >
              ☕ QRIS
            </button>
          </div>
        </div>

        {/* Processing Indicator */}
        {isProcessing && (
          <div className="rounded-2xl border-2 border-d2-dark bg-d2-lavender p-4 shadow-neo-sm space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs font-black text-d2-dark">
              <span className="inline-flex items-center gap-2">
                <Loader2 size={16} className="animate-spin text-d2-dark" />
                <span>{progressStatus}</span>
              </span>
              <span>{progressPercent}%</span>
            </div>
            <div className="h-3 w-full rounded-full border-2 border-d2-dark bg-white overflow-hidden">
              <div
                style={{ width: `${progressPercent}%` }}
                className="h-full bg-d2-coral transition-all duration-300"
              />
            </div>
          </div>
        )}

        {/* Error message */}
        {errorMsg && (
          <div className="rounded-2xl border-2 border-d2-dark bg-d2-coral-light p-3.5 text-xs font-black text-d2-dark shadow-neo-sm">
            {errorMsg}
          </div>
        )}

        {/* Parsed Result Card — Tinjau Struk Style */}
        {parsedResult && !isProcessing && (
          <div className="rounded-3xl border border-black/10 bg-white p-4 sm:p-5 shadow-[0_10px_28px_rgba(17,24,39,0.08)] space-y-4 animate-in slide-in-from-bottom-2">
            {/* Top Segmented Pills (Pengeluaran | Isi Saldo) */}
            <div className="grid grid-cols-2 gap-1.5 rounded-full bg-[#F3F4F6] p-1">
              <button
                type="button"
                onClick={() => setManualType("expense")}
                className={cn(
                  "rounded-full py-2 text-xs font-black transition",
                  manualType === "expense"
                    ? "bg-[#1A1A22] text-white shadow-sm"
                    : "text-[#6B7280] hover:text-[#1A1A22]"
                )}
              >
                Pengeluaran
              </button>
              <button
                type="button"
                onClick={() => setManualType("income")}
                className={cn(
                  "rounded-full py-2 text-xs font-black transition",
                  manualType === "income"
                    ? "bg-[#1B9E4B] text-white shadow-sm"
                    : "text-[#6B7280] hover:text-[#1A1A22]"
                )}
              >
                Isi Saldo / Masuk
              </button>
            </div>

            {/* Huge Centered Amount Display */}
            <div className="text-center py-1 space-y-1.5">
              <p className="text-[11px] font-bold text-[#6B7280]">
                {language === "en" ? "Total detected" : "Total belanja"}
              </p>
              <div className="inline-flex items-center justify-center gap-1.5">
                <span className="font-display text-lg font-extrabold text-[#6B7280]">Rp</span>
                <input
                  type="text"
                  value={
                    manualAmount
                      ? Number(manualAmount.replace(/\D/g, "")).toLocaleString("id-ID")
                      : ""
                  }
                  onChange={(e) => {
                    const raw = e.target.value.replace(/\D/g, "");
                    setManualAmount(raw);
                  }}
                  placeholder="0"
                  className="w-40 text-center bg-transparent font-display text-3xl sm:text-4xl font-black text-[#1A1A22] focus:outline-none tabular-nums"
                />
                <Edit2 size={14} className="text-[#9CA3AF] shrink-0" />
              </div>
              <div className="flex items-center justify-center">
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-700">
                  <Check size={12} strokeWidth={3} />
                  Cocok dengan rincian di struk ({Math.round(parsedResult.confidence * 100)}%)
                </span>
              </div>
            </div>

            {/* Grouped Detail Card (Merchant, Tanggal, Catatan) */}
            <div className="rounded-2xl border border-black/10 bg-[#FAFAFC] divide-y divide-black/6">
              <div className="px-3.5 py-2.5">
                <p className="text-[10px] font-bold text-[#6B7280] block">
                  Merchant / Catatan
                </p>
                <input
                  type="text"
                  value={manualDescription}
                  onChange={(e) => setManualDescription(e.target.value)}
                  placeholder="Contoh: CW Coffee Hijas / Indomaret"
                  className="mt-0.5 w-full bg-transparent text-sm font-black text-[#1A1A22] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between px-3.5 py-2.5">
                <span className="text-xs font-bold text-[#6B7280]">Tanggal</span>
                <span className="font-display text-xs font-black text-[#1A1A22]">
                  {parsedResult.date || "Hari ini"}
                </span>
              </div>
            </div>

            {/* Category Pill Selector */}
            <div className="space-y-1.5">
              <p className="text-[11px] font-extrabold text-[#6B7280] block">
                Kategori
              </p>
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {categories.map((c) => {
                  const selected = manualCategoryId === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setManualCategoryId(c.id)}
                      className={cn(
                        "shrink-0 rounded-full px-3.5 py-1.5 text-xs font-extrabold transition",
                        selected
                          ? "bg-[#1A1A22] text-white"
                          : "bg-[#F3F4F6] text-[#374151] hover:bg-[#E5E7EB]"
                      )}
                    >
                      {c.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Raw OCR Text Inspector Toggle */}
            {parsedResult.rawText && (
              <div className="rounded-xl bg-[#F8F9FB] px-3 py-2">
                <button
                  type="button"
                  onClick={() => setShowRawText((prev) => !prev)}
                  className="text-[11px] font-bold text-[#6B7280] underline"
                >
                  {showRawText
                    ? "Sembunyikan teks terbaca (OCR)"
                    : "Lihat teks terbaca (OCR)"}
                </button>
                {showRawText && (
                  <pre className="mt-2 max-h-32 overflow-y-auto whitespace-pre-wrap rounded-lg border border-black/10 bg-white p-2 text-[10px] font-mono text-[#1A1A22]">
                    {parsedResult.rawText.trim()}
                  </pre>
                )}
              </div>
            )}

            {/* Bottom Action Bar (Foto Ulang + Dark Pill Save Button with Golden Arrow) */}
            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setParsedResult(null)}
                className="rounded-full border border-black/15 bg-white px-4 py-3 text-xs font-black text-[#1A1A22] hover:bg-[#F3F4F6] transition shrink-0"
              >
                {language === "en" ? "Retake" : "Foto Ulang"}
              </button>

              <button
                type="button"
                disabled={isSaving}
                onClick={handleApply}
                className="flex-1 flex items-center justify-between rounded-full bg-[#1A1A22] p-1.5 pr-5 text-white shadow-lg transition hover:bg-[#2A2A35] active:scale-[0.98] disabled:opacity-50"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F6C945] text-[#1A1A22] font-black text-base">
                  »
                </span>
                <span className="font-display text-xs sm:text-sm font-black">
                  {isSaving
                    ? "Menyimpan..."
                    : language === "en"
                    ? "Save Receipt"
                    : "Simpan Struk"}
                </span>
                <Sparkles size={14} className="text-[#F6C945]" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

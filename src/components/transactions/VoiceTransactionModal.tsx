"use client";

import React, { useMemo, useRef, useState } from "react";
import { format } from "date-fns";
import { Check, Mic, MicOff, Sparkles, Tag, X } from "lucide-react";
import { useCoupleWorkspace } from "@/hooks/useCoupleWorkspace";
import { formatIDR } from "@/utils/currency";
import { JoySuccessCelebration } from "@/components/ui/JoySuccessCelebration";
import { cn } from "@/utils/cn";

interface VoiceTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyParsedData?: (data: {
    amount: number;
    voucherSaved: number;
    type: "income" | "expense";
    description: string;
    categoryId?: string;
  }) => void;
}

interface ParsedVoiceTx {
  amount: number;
  voucherSaved: number;
  type: "income" | "expense";
  description: string;
}

function normalizeIndonesianSpokenNumbers(raw: string): string {
  let s = raw.toLowerCase();
  const slangMap: Array<[RegExp, string]> = [
    [/\bsetengah\s+juta\b/g, "500000"],
    [/\bsejuta\b/g, "1000000"],
    [/\bseratus\s+ribu\b/g, "100000"],
    [/\blima\s+puluh\s+ribu\b/g, "50000"],
    [/\bdua\s+puluh\s+lima\s+ribu\b/g, "25000"],
    [/\bdua\s+puluh\s+ribu\b/g, "20000"],
    [/\btiga\s+puluh\s+ribu\b/g, "30000"],
    [/\bempat\s+puluh\s+ribu\b/g, "40000"],
    [/\benam\s+puluh\s+ribu\b/g, "60000"],
    [/\btujuh\s+puluh\s+ribu\b/g, "70000"],
    [/\bdelapan\s+puluh\s+ribu\b/g, "80000"],
    [/\bsembilan\s+puluh\s+ribu\b/g, "90000"],
    [/\blima\s+belas\s+ribu\b/g, "15000"],
    [/\bsepuluh\s+ribu\b/g, "10000"],
    [/\blima\s+ribu\b/g, "5000"],
    [/\bseribu\b/g, "1000"],
    [/\bceban\b/g, "10000"],
    [/\bgoceng\b/g, "5000"],
    [/\bnopek\b/g, "200000"],
    [/\bgopek\b/g, "500"],
  ];
  for (const [re, val] of slangMap) {
    s = s.replace(re, val);
  }
  return s;
}

function parseAmountToken(numStr: string, unit?: string): number {
  const normalized = numStr.replace(/\./g, "").replace(",", ".");
  const base = Number.parseFloat(normalized);
  if (Number.isNaN(base) || base <= 0) return 0;
  const u = (unit || "").toLowerCase();
  if (u === "jt" || u === "juta") return Math.round(base * 1_000_000);
  if (u === "rb" || u === "ribu" || u === "k") return Math.round(base * 1_000);
  return Math.round(base);
}

function parseIndonesianVoiceText(raw: string): ParsedVoiceTx {
  const text = raw.trim();
  if (!text) {
    return { amount: 0, voucherSaved: 0, type: "expense", description: "" };
  }

  const normalizedText = normalizeIndonesianSpokenNumbers(text);
  const lower = normalizedText.toLowerCase();
  const isIncome = /(gaji|bonus|terima|masuk|top\s?up|isi\s?saldo|transferan\s?masuk|refund)/.test(
    lower
  );

  // Extract optional voucher/discount ("diskon 10rb", "voucher 5000", "hemat 15 ribu")
  let voucherSaved = 0;
  let cleaned = normalizedText;
  const voucherMatch = cleaned.match(
    /(?:diskon|voucher|hemat|potongan)\s+(?:rp\.?\s*)?(\d+(?:[.,]\d+)?)\s*(jt|juta|rb|ribu|k)?/i
  );
  if (voucherMatch) {
    voucherSaved = parseAmountToken(voucherMatch[1], voucherMatch[2]);
    cleaned = cleaned.replace(voucherMatch[0], " ").trim();
  }

  // Extract main amount
  let amount = 0;
  const amountMatch = cleaned.match(
    /(?:rp\.?\s*)?(\d+(?:[.,]\d+)?)\s*(jt|juta|rb|ribu|k)?/i
  );
  if (amountMatch) {
    amount = parseAmountToken(amountMatch[1], amountMatch[2]);
    cleaned = cleaned.replace(amountMatch[0], " ").trim();
  }

  const description = cleaned.replace(/\s+/g, " ").trim() || text;
  return {
    amount,
    voucherSaved,
    type: isIncome ? "income" : "expense",
    description:
      description.charAt(0).toUpperCase() + description.slice(1),
  };
}

export function VoiceTransactionModal({
  isOpen,
  onClose,
  onApplyParsedData,
}: VoiceTransactionModalProps) {
  const { profile, categories, addTransaction } = useCoupleWorkspace();
  const [transcript, setTranscript] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [celebration, setCelebration] = useState<{
    amount: number;
    type: "income" | "expense";
    description: string;
    voucherSaved: number;
  } | null>(null);

  const recognitionRef = useRef<{ stop: () => void } | null>(null);

  const parsed = useMemo(
    () => parseIndonesianVoiceText(transcript),
    [transcript]
  );

  const matchedCategory = useMemo(() => {
    const pool = categories.filter((c) => c.type === parsed.type);
    if (pool.length === 0) return categories[0];
    const desc = parsed.description.toLowerCase();
    const byKeyword = pool.find((c) => {
      const name = c.name.toLowerCase();
      if (/(kopi|makan|jajan|bakso|sate|nasi|minum|cafe|resto)/.test(desc)) {
        return name.includes("food") || name.includes("makan");
      }
      if (/(bensin|ojek|grab|gojek|parkir|tol|kereta)/.test(desc)) {
        return name.includes("trans");
      }
      if (/(listrik|wifi|kos|tagihan|pulsa|kuota)/.test(desc)) {
        return name.includes("bill") || name.includes("tagihan");
      }
      if (/(belanja|indomaret|alfamart|shopee|tokopedia)/.test(desc)) {
        return name.includes("shop") || name.includes("belanja");
      }
      return false;
    });
    return byKeyword || pool[0];
  }, [categories, parsed.type, parsed.description]);

  const handleToggleMic = async () => {
    setError(null);
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    // 1. Prefer Native Android SpeechRecognizer bridge when running inside Melodi APK
    const androidWin = window as unknown as {
      MelodiAndroid?: { startVoiceInput?: () => boolean };
      __melodiVoicePartial?: (text: string) => void;
      __melodiVoiceResult?: (text: string) => void;
    };
    if (androidWin.MelodiAndroid?.startVoiceInput) {
      setIsListening(true);
      androidWin.__melodiVoicePartial = (partialText: string) => {
        if (partialText && partialText.trim()) {
          setTranscript(partialText.trim());
          setError(null);
        }
      };
      androidWin.__melodiVoiceResult = (spokenText: string) => {
        setIsListening(false);
        const clean = spokenText?.trim() || "";
        if (!clean) return;
        setTranscript(clean);
        setError(null);

        // Immediately auto-fill parent form without waiting for an extra tap
        if (onApplyParsedData) {
          const quickParsed = parseIndonesianVoiceText(clean);
          if (quickParsed.amount > 0) {
            const pool = categories.filter((c) => c.type === quickParsed.type);
            const descLower = quickParsed.description.toLowerCase();
            const cat =
              pool.find((c) => {
                const name = c.name.toLowerCase();
                if (/(kopi|makan|jajan|bakso|sate|nasi|minum|cafe|resto)/.test(descLower)) {
                  return name.includes("food") || name.includes("makan");
                }
                if (/(bensin|ojek|grab|gojek|parkir|tol|kereta)/.test(descLower)) {
                  return name.includes("trans");
                }
                if (/(listrik|wifi|kos|tagihan|pulsa|kuota)/.test(descLower)) {
                  return name.includes("bill") || name.includes("tagihan");
                }
                if (/(belanja|indomaret|alfamart|shopee|tokopedia)/.test(descLower)) {
                  return name.includes("shop") || name.includes("belanja");
                }
                return false;
              }) ||
              pool[0] ||
              categories[0];

            onApplyParsedData({
              amount: quickParsed.amount,
              voucherSaved: quickParsed.voucherSaved,
              type: quickParsed.type,
              description: quickParsed.description,
              categoryId: cat?.id,
            });
            setTranscript("");
            onClose();
          }
        }
      };
      const launched = androidWin.MelodiAndroid.startVoiceInput();
      if (launched) return;
      setIsListening(false);
    }

    const w = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        continuous: boolean;
        maxAlternatives: number;
        onresult: (e: {
          results: ArrayLike<ArrayLike<{ transcript: string }>>;
        }) => void;
        onerror: (e: { error?: string }) => void;
        onend: () => void;
        start: () => void;
        stop: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        continuous: boolean;
        maxAlternatives: number;
        onresult: (e: {
          results: ArrayLike<ArrayLike<{ transcript: string }>>;
        }) => void;
        onerror: (e: { error?: string }) => void;
        onend: () => void;
        start: () => void;
        stop: () => void;
      };
    };

    const SpeechRec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SpeechRec) {
      setError(
        "Browser/WebView ini belum mendukung Speech-to-Text. Ketuk kolom teks di bawah lalu pakai tombol Mic di keyboard HP kamu!"
      );
      return;
    }

    try {
      // Prompt explicit mic permission first on Android WebView / mobile browsers
      if (navigator.mediaDevices?.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((track) => track.stop());
      }

      const rec = new SpeechRec();
      rec.lang = "id-ID";
      rec.interimResults = true;
      rec.continuous = false;
      rec.maxAlternatives = 1;
      rec.onresult = (event) => {
        let text = "";
        for (let i = 0; i < event.results.length; i += 1) {
          text += event.results[i][0].transcript;
        }
        setTranscript(text.trim());
      };
      rec.onerror = (ev) => {
        setIsListening(false);
        if (ev?.error === "not-allowed") {
          setError("Izin mikrofon ditolak. Aktifkan izin Mic di Pengaturan HP, atau pakai Mic keyboard.");
        } else if (ev?.error === "no-speech") {
          setError("Suara belum terdengar. Coba bicara lebih dekat ke mikrofon.");
        } else {
          setError("Mikrofon tidak merespons di WebView ini. Kamu bisa ketuk kolom teks di bawah & pakai Mic keyboard HP!");
        }
      };
      rec.onend = () => {
        setIsListening(false);
      };
      recognitionRef.current = rec;
      rec.start();
      setIsListening(true);
    } catch {
      setIsListening(false);
      setError("Gagal mengakses mikrofon. Pastikan izin Mic aktif, atau pakai Mic keyboard di kolom teks bawah.");
    }
  };

  const handleSave = async () => {
    if (!profile || parsed.amount <= 0 || !matchedCategory) return;
    setIsSaving(true);
    setError(null);
    try {
      const descWithVoucher =
        parsed.voucherSaved > 0
          ? `${parsed.description} (Hemat voucher ${formatIDR(parsed.voucherSaved)})`
          : parsed.description;

      await addTransaction({
        type: parsed.type,
        scope: "shared",
        amount: parsed.amount,
        category_id: matchedCategory.id,
        paid_by: profile.id,
        description: descWithVoucher,
        occurred_on: format(new Date(), "yyyy-MM-dd"),
      });

      setCelebration({
        amount: parsed.amount,
        type: parsed.type,
        description: parsed.description,
        voucherSaved: parsed.voucherSaved,
      });
      setTranscript("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal menyimpan transaksi."
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (celebration) {
    return (
      <JoySuccessCelebration
        isOpen={true}
        title="Catat Cepat Berhasil!"
        amount={celebration.amount}
        type={celebration.type}
        description={celebration.description}
        voucherSaved={celebration.voucherSaved}
        onClose={() => {
          setCelebration(null);
          onClose();
        }}
      />
    );
  }

  if (!isOpen) return null;

  return (
    <div
      role="presentation"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4"
    >
      <div
        role="presentation"
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-md rounded-t-[32px] sm:rounded-[32px] bg-white p-5 sm:p-6 shadow-2xl space-y-4 animate-in slide-in-from-bottom-4"
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#1A1A22] text-[#F6C945]">
              <Sparkles size={17} />
            </span>
            <div>
              <h2 className="font-display text-base font-black text-[#1A1A22]">
                Catat Cepat Pakai Suara
              </h2>
              <p className="text-[11px] font-semibold text-[#6B7280]">
                Contoh: &ldquo;Kopi susu 28rb diskon 5rb&rdquo;
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F3F4F6] text-[#1A1A22]"
          >
            <X size={18} />
          </button>
        </div>

        {/* Big Pulsing Mic Button */}
        <div className="flex flex-col items-center py-2">
          <button
            type="button"
            onClick={handleToggleMic}
            className={cn(
              "relative flex h-20 w-20 items-center justify-center rounded-full transition active:scale-95",
              isListening
                ? "bg-[#FF2B7A] text-white shadow-[0_0_0_12px_rgba(255,43,122,0.18)] animate-pulse"
                : "bg-[#1A1A22] text-[#F6C945] shadow-[0_10px_24px_rgba(26,26,34,0.28)]"
            )}
          >
            {isListening ? <MicOff size={30} /> : <Mic size={30} />}
          </button>
          <p className="mt-2.5 text-xs font-bold text-[#6B7280]">
            {isListening
              ? "Sedang mendengarkan... bicara sekarang"
              : "Tap mikrofon atau ketik langsung di bawah"}
          </p>
        </div>

        {/* Editable Transcript Input */}
        <input
          type="text"
          value={transcript}
          onChange={(e) => setTranscript(e.target.value)}
          placeholder="Ketik atau ucapkan: Kopi susu 28 ribu..."
          className="w-full rounded-2xl border border-black/15 bg-[#F8F9FB] px-4 py-3 text-sm font-bold text-[#1A1A22] focus:border-[#1A1A22] focus:bg-white"
        />

        {/* Quick Example Chips (Clean Wrapped Pills with Emojis) */}
        <div className="flex flex-wrap items-center gap-2">
          {[
            { emoji: "☕", text: "Kopi susu 28rb" },
            { emoji: "🍜", text: "Makan siang 45rb diskon 10rb" },
            { emoji: "⛽", text: "Bensin 50rb" },
            { emoji: "💰", text: "Gaji 5 juta" },
          ].map((sample) => (
            <button
              key={sample.text}
              type="button"
              onClick={() => {
                setTranscript(sample.text);
                setError(null);
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#F3F4F6] px-3 py-1.5 text-[11px] font-bold text-[#374151] hover:bg-[#F6C945] hover:text-[#1A1A22] transition active:scale-95"
            >
              <span>{sample.emoji}</span>
              <span>{sample.text}</span>
            </button>
          ))}
        </div>

        {/* Live Parsed Preview */}
        {parsed.amount > 0 && (
          <div className="rounded-2xl border border-black/10 bg-[#FAFAFC] p-3.5 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-[#1A1A22] truncate">
                {parsed.description}
              </span>
              <span
                className={cn(
                  "font-display text-base font-black tabular-nums",
                  parsed.type === "income" ? "text-emerald-600" : "text-[#1A1A22]"
                )}
              >
                {parsed.type === "income" ? "+" : "-"}
                {formatIDR(parsed.amount)}
              </span>
            </div>
            <div className="flex items-center gap-2 text-[11px] font-bold text-[#6B7280]">
              <span className="rounded-full bg-white border border-black/10 px-2 py-0.5">
                {matchedCategory?.name || "Umum"}
              </span>
              {parsed.voucherSaved > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-emerald-700">
                  <Tag size={10} />
                  Hemat {formatIDR(parsed.voucherSaved)}
                </span>
              )}
            </div>
          </div>
        )}

        {error && (
          <p className="text-xs font-bold text-rose-600 text-center">{error}</p>
        )}

        {/* Save / Apply Button */}
        <button
          type="button"
          disabled={parsed.amount <= 0 || isSaving}
          onClick={() => {
            if (onApplyParsedData) {
              onApplyParsedData({
                amount: parsed.amount,
                voucherSaved: parsed.voucherSaved,
                type: parsed.type,
                description: parsed.description,
                categoryId: matchedCategory?.id,
              });
              setTranscript("");
              onClose();
            } else {
              void handleSave();
            }
          }}
          className="w-full flex items-center justify-center gap-2 rounded-full bg-[#1A1A22] py-3.5 px-5 font-display text-sm font-black text-white shadow-lg transition hover:bg-[#2A2A35] active:scale-[0.98] disabled:opacity-40"
        >
          <Check size={17} strokeWidth={3} />
          <span>
            {onApplyParsedData
              ? "Isi ke Form Transaksi"
              : isSaving
              ? "Menyimpan..."
              : "Simpan Transaksi"}
          </span>
        </button>
      </div>
    </div>
  );
}

"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import {
  ArrowLeft,
  Calendar,
  Check,
  Edit2,
  Loader2,
  Mic,
  ScanLine,
  SendHorizontal,
  Sparkles,
  Store,
  Tag,
  User,
} from "lucide-react";
import { Category, CoupleMember, Profile, TransactionType } from "@/types/database";
import type { TransactionFormValues } from "@/schemas/validation";
import dynamic from "next/dynamic";
import { JoySuccessCelebration } from "@/components/ui/JoySuccessCelebration";
import { formatIDR } from "@/utils/currency";
import { cn } from "@/utils/cn";

const ReceiptScannerModal = dynamic(
  () =>
    import("@/components/transactions/ReceiptScannerModal").then(
      (m) => m.ReceiptScannerModal
    ),
  { ssr: false }
);

const VoiceTransactionModal = dynamic(
  () =>
    import("@/components/transactions/VoiceTransactionModal").then(
      (m) => m.VoiceTransactionModal
    ),
  { ssr: false }
);

interface JoyTransactionFormProps {
  currentProfile: Profile;
  members: CoupleMember[];
  categories: Category[];
  initialType?: TransactionType;
  initialOpenScanner?: boolean;
  onSubmitTransaction: (values: TransactionFormValues) => Promise<void>;
}

const QUICK_AMOUNTS = [10_000, 25_000, 50_000, 100_000];

export function JoyTransactionForm({
  currentProfile,
  members,
  categories,
  initialType = "expense",
  initialOpenScanner = false,
  onSubmitTransaction,
}: JoyTransactionFormProps) {
  const router = useRouter();
  const [type, setType] = useState<TransactionType>(initialType);
  const [amountRaw, setAmountRaw] = useState("");
  const [voucherRaw, setVoucherRaw] = useState("");
  const [description, setDescription] = useState("");
  const [occurredOn, setOccurredOn] = useState(format(new Date(), "yyyy-MM-dd"));
  const [paidBy, setPaidBy] = useState(currentProfile.id);
  const [categoryId, setCategoryId] = useState("");
  const [quickText, setQuickText] = useState("");
  const [quickFeedback, setQuickFeedback] = useState<string | null>(null);
  const [isScannerOpen, setIsScannerOpen] = useState(initialOpenScanner);
  const [isVoiceOpen, setIsVoiceOpen] = useState(false);
  const [morphState, setMorphState] = useState<"idle" | "saving" | "done">("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [celebration, setCelebration] = useState<{
    amount: number;
    type: TransactionType;
    description: string;
    voucherSaved: number;
  } | null>(null);

  const filteredCategories = useMemo(
    () => categories.filter((c) => c.type === type),
    [categories, type]
  );

  const activeCategoryId =
    filteredCategories.find((c) => c.id === categoryId)?.id ||
    filteredCategories[0]?.id ||
    categories[0]?.id ||
    "";

  const numericAmount = parseInt(amountRaw.replace(/\D/g, ""), 10) || 0;
  const numericVoucher = parseInt(voucherRaw.replace(/\D/g, ""), 10) || 0;

  const handleApplyQuickText = (inputStr?: string) => {
    const raw = (inputStr ?? quickText).trim();
    if (!raw) return;

    const lower = raw.toLowerCase();
    const detectedType: TransactionType =
      /(gaji|salary|bonus|thr|freelance|komisi|hadiah|gift|masuk|top\s?up|isi\s?saldo)/i.test(
        lower
      )
        ? "income"
        : "expense";

    let cleaned = raw;
    let detectedVoucher = 0;
    const voucherMatch = cleaned.match(
      /(?:diskon|voucher|hemat|potongan)\s+(?:rp\.?\s*)?(\d+(?:[.,]\d+)?)\s*(jt|juta|rb|ribu|k)?/i
    );
    if (voucherMatch) {
      const vb = parseFloat(voucherMatch[1].replace(/\./g, "").replace(",", "."));
      const vu = (voucherMatch[2] || "").toLowerCase();
      detectedVoucher =
        vu === "jt" || vu === "juta"
          ? Math.round(vb * 1_000_000)
          : vu === "rb" || vu === "ribu" || vu === "k"
          ? Math.round(vb * 1_000)
          : Math.round(vb);
      cleaned = cleaned.replace(voucherMatch[0], " ").trim();
    }

    let detectedAmount = 0;
    const amtMatch = cleaned.match(
      /(?:rp\.?\s*)?(\d+(?:[.,]\d+)?)\s*(jt|juta|rb|ribu|k)?/i
    );
    if (amtMatch) {
      const base = parseFloat(amtMatch[1].replace(/\./g, "").replace(",", "."));
      const u = (amtMatch[2] || "").toLowerCase();
      detectedAmount =
        u === "jt" || u === "juta"
          ? Math.round(base * 1_000_000)
          : u === "rb" || u === "ribu" || u === "k"
          ? Math.round(base * 1_000)
          : Math.round(base);
      cleaned = cleaned.replace(amtMatch[0], " ").trim();
    }

    const finalDesc = cleaned.replace(/\s+/g, " ").trim();
    const pool = categories.filter((c) => c.type === detectedType);
    const matchedCat = pool.find((c) => {
      const n = c.name.toLowerCase();
      if (/(kopi|makan|minum|jajan|bakso|sate|nasi|cafe|resto|roti|ayam)/.test(lower)) {
        return n.includes("food") || n.includes("makan");
      }
      if (/(bensin|ojek|grab|gojek|parkir|tol|kereta)/.test(lower)) {
        return n.includes("trans");
      }
      if (/(listrik|wifi|kos|tagihan|pulsa|kuota|air)/.test(lower)) {
        return n.includes("bill") || n.includes("tagihan");
      }
      if (/(belanja|indomaret|alfamart|shopee|tokopedia|mall)/.test(lower)) {
        return n.includes("shop") || n.includes("belanja");
      }
      if (/(gaji|salary|bonus|thr)/.test(lower)) {
        return n.includes("sal") || n.includes("gaji") || n.includes("bonus");
      }
      return false;
    });

    setType(detectedType);
    if (detectedAmount > 0) setAmountRaw(String(detectedAmount));
    if (detectedVoucher > 0) setVoucherRaw(String(detectedVoucher));
    if (finalDesc) {
      setDescription(finalDesc.charAt(0).toUpperCase() + finalDesc.slice(1));
    }
    if (matchedCat) setCategoryId(matchedCat.id);

    setQuickText("");
    setErrorMsg(null);
    setQuickFeedback("✓ Terisi otomatis ke form di bawah!");
    setTimeout(() => setQuickFeedback(null), 2500);
  };

  const handleAddQuick = (delta: number) => {
    setAmountRaw(String(numericAmount + delta));
    setErrorMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (morphState !== "idle") return;
    if (numericAmount <= 0) {
      setErrorMsg("Masukkan nominal transaksi lebih dari Rp 0.");
      return;
    }
    if (!activeCategoryId) {
      setErrorMsg("Pilih kategori terlebih dahulu.");
      return;
    }

    const baseDesc =
      description.trim() ||
      (type === "income" ? "Isi Saldo / Pemasukan" : "Pengeluaran Harian");
    const finalDesc =
      numericVoucher > 0
        ? `${baseDesc} (Hemat voucher ${formatIDR(numericVoucher)})`
        : baseDesc;

    setMorphState("saving");
    setErrorMsg(null);
    try {
      await onSubmitTransaction({
        type,
        scope: "shared",
        amount: numericAmount,
        category_id: activeCategoryId,
        paid_by: paidBy || currentProfile.id,
        description: finalDesc,
        occurred_on: occurredOn,
      });

      setMorphState("done");
      setTimeout(() => {
        setCelebration({
          amount: numericAmount,
          type,
          description: baseDesc,
          voucherSaved: numericVoucher,
        });
        setMorphState("idle");
      }, 420);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal menyimpan transaksi."
      );
      setMorphState("idle");
    }
  };

  if (celebration) {
    return (
      <JoySuccessCelebration
        isOpen={true}
        title="Transaksi Berhasil Dicatat!"
        amount={celebration.amount}
        type={celebration.type}
        description={celebration.description}
        voucherSaved={celebration.voucherSaved}
        onClose={() => {
          setCelebration(null);
          router.push("/dashboard");
        }}
      />
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 pb-8">
      {/* Top Clean Bar (No Yellow Circle Here) */}
      <div className="flex items-center justify-between gap-2 pt-1">
        <button
          type="button"
          onClick={() => router.back()}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#1A1A22] shadow-sm border border-black/5 hover:bg-[#F3F4F6] transition"
          aria-label="Kembali"
        >
          <ArrowLeft size={18} />
        </button>

        <h1 className="font-display text-lg font-black text-[#1A1A22]">
          Catat Transaksi
        </h1>

        <div className="h-10 w-10" />
      </div>

      {/* Segmented Type Pills */}
      <div className="grid grid-cols-2 gap-1.5 rounded-full bg-white p-1.5 shadow-sm border border-black/5">
        <button
          type="button"
          onClick={() => setType("expense")}
          className={cn(
            "rounded-full py-2.5 text-xs font-black transition",
            type === "expense"
              ? "bg-[#1A1A22] text-white shadow-sm"
              : "text-[#6B7280] hover:text-[#1A1A22]"
          )}
        >
          Pengeluaran
        </button>
        <button
          type="button"
          onClick={() => setType("income")}
          className={cn(
            "rounded-full py-2.5 text-xs font-black transition",
            type === "income"
              ? "bg-[#00AA13] text-white shadow-sm"
              : "text-[#6B7280] hover:text-[#1A1A22]"
          )}
        >
          Isi Saldo / Masuk
        </button>
      </div>

      {/* Catat Kilat + Scan Struk Button Side-by-Side */}
      <div className="rounded-3xl bg-white p-3.5 shadow-[0_6px_20px_rgba(41,34,46,0.05)] border border-[#ECE8E4] space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-black text-[#29222E]">
            <Sparkles size={13} className="text-[#F59E0B]" />
            <span>Catat Kilat</span>
          </span>
          {quickFeedback ? (
            <span className="text-[11px] font-extrabold text-[#00AA13]">
              {quickFeedback}
            </span>
          ) : (
            <span className="text-[10px] font-semibold text-[#5C5463]">
              Auto-isi nominal, kategori &amp; diskon
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={quickText}
            onChange={(e) => setQuickText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleApplyQuickText();
              }
            }}
            placeholder="Kopi 25rb / Makan 40rb diskon 10rb..."
            className="flex-1 min-w-0 rounded-full bg-[#F7F5F2] px-3.5 py-2.5 text-xs font-bold text-[#29222E] placeholder:text-[#9CA3AF] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => handleApplyQuickText()}
            aria-label="Terapkan Catat Kilat"
            title="Terapkan Catat Kilat"
            className="shrink-0 flex h-10 w-10 items-center justify-center rounded-full bg-[#1A1A22] text-white shadow-xs hover:bg-[#2A2A35] active:scale-95 transition"
          >
            <SendHorizontal size={16} />
          </button>
          <button
            type="button"
            onClick={() => setIsScannerOpen(true)}
            aria-label="Scan Struk atau QR"
            title="Scan Struk / Bukti TF"
            className="shrink-0 flex h-10 w-10 items-center justify-center rounded-full bg-[#F6C945] text-[#1A1A22] shadow-sm hover:scale-105 active:scale-95 transition"
          >
            <ScanLine size={18} />
          </button>
          <button
            type="button"
            onClick={() => setIsVoiceOpen(true)}
            aria-label="Catat Pakai Suara"
            title="Catat Pakai Suara"
            className="shrink-0 flex h-10 w-10 items-center justify-center rounded-full bg-[#1A1A22] text-[#F6C945] shadow-sm hover:scale-105 active:scale-95 transition"
          >
            <Mic size={18} />
          </button>
        </div>
      </div>

      {/* Huge Centered Amount Card */}
      <div className="rounded-[28px] bg-white p-5 text-center shadow-[0_8px_26px_rgba(17,24,39,0.05)] border border-black/5 space-y-3">
        <p className="text-xs font-semibold text-[#6B7280]">
          {type === "income" ? "Nominal masuk" : "Total belanja"}
        </p>

        <div className="inline-flex items-center justify-center gap-1.5">
          <span className="font-display text-xl font-extrabold text-[#9CA3AF]">
            Rp
          </span>
          <input
            type="text"
            inputMode="numeric"
            autoFocus={!initialOpenScanner}
            value={
              numericAmount > 0 ? numericAmount.toLocaleString("id-ID") : ""
            }
            onChange={(e) => {
              setAmountRaw(e.target.value.replace(/\D/g, ""));
              setErrorMsg(null);
            }}
            placeholder="0"
            className="w-48 text-center bg-transparent font-display text-4xl font-black text-[#1A1A22] tabular-nums focus:outline-none"
          />
          <Edit2 size={15} className="text-[#9CA3AF] shrink-0" />
        </div>

        {/* Quick Amount Chips */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1">
          {QUICK_AMOUNTS.map((amt) => (
            <button
              key={amt}
              type="button"
              onClick={() => handleAddQuick(amt)}
              className="rounded-full bg-[#F3F4F6] px-3 py-1 text-[11px] font-extrabold text-[#374151] hover:bg-[#F6C945] hover:text-[#1A1A22] transition active:scale-95"
            >
              +{(amt / 1000).toLocaleString("id-ID")}rb
            </button>
          ))}
        </div>
      </div>

      {/* Morphing Simpan Transaksi Button (Right Below Total Belanjaan) */}
      <div className="flex justify-center">
        <button
          type="submit"
          disabled={morphState !== "idle" || numericAmount <= 0}
          className={cn(
            "relative flex items-center justify-center overflow-hidden font-display text-sm font-black text-white shadow-[0_12px_28px_rgba(26,26,34,0.22)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.97] disabled:opacity-40",
            morphState === "idle" && "w-full h-14 rounded-full bg-[#1A1A22] hover:bg-[#2A2A35] px-6",
            morphState === "saving" && "w-14 h-14 rounded-full bg-[#1A1A22]",
            morphState === "done" && "w-44 h-14 rounded-full bg-[#16A34A] shadow-[0_12px_28px_rgba(22,163,74,0.35)]"
          )}
        >
          {morphState === "idle" && (
            <span className="flex items-center gap-2">
              <Sparkles size={16} className="text-[#F6C945]" />
              <span>Simpan Transaksi</span>
            </span>
          )}
          {morphState === "saving" && (
            <Loader2 size={22} className="animate-spin text-[#F6C945]" />
          )}
          {morphState === "done" && (
            <span className="flex items-center gap-1.5 animate-in zoom-in-75 duration-200">
              <Check size={19} strokeWidth={3} />
              <span>Tersimpan!</span>
            </span>
          )}
        </button>
      </div>

      {errorMsg && (
        <p className="rounded-2xl bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-600 text-center">
          {errorMsg}
        </p>
      )}

      {/* Grouped Detail Card (Merchant, Tanggal, Hemat Voucher, Dibayar Oleh) */}
      <div className="rounded-[28px] bg-white shadow-[0_8px_26px_rgba(17,24,39,0.05)] border border-black/5 divide-y divide-black/6 overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-3.5">
          <Store size={17} className="text-[#6B7280] shrink-0" />
          <div className="flex-1 min-w-0">
            <label className="block text-[10px] font-bold text-[#9CA3AF]">
              Merchant / Keterangan
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Contoh: Kopi Kenangan, Makan Siang..."
              className="w-full bg-transparent text-sm font-extrabold text-[#1A1A22] placeholder:text-[#9CA3AF] focus:outline-none"
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 px-4 py-3.5">
          <div className="flex items-center gap-3">
            <Calendar size={17} className="text-[#6B7280] shrink-0" />
            <span className="text-xs font-bold text-[#6B7280]">Tanggal</span>
          </div>
          <input
            type="date"
            value={occurredOn}
            onChange={(e) => setOccurredOn(e.target.value)}
            className="bg-transparent text-xs font-black text-[#1A1A22] focus:outline-none text-right"
          />
        </div>

        {type === "expense" && (
          <div className="flex items-center gap-3 px-4 py-3.5">
            <Tag size={17} className="text-[#00AA13] shrink-0" />
            <div className="flex-1 min-w-0">
              <label className="block text-[10px] font-bold text-[#9CA3AF]">
                Hemat Voucher / Diskon (Opsional)
              </label>
              <div className="flex items-center gap-1">
                <span className="text-xs font-bold text-[#6B7280]">Rp</span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={
                    numericVoucher > 0
                      ? numericVoucher.toLocaleString("id-ID")
                      : ""
                  }
                  onChange={(e) =>
                    setVoucherRaw(e.target.value.replace(/\D/g, ""))
                  }
                  placeholder="0"
                  className="w-full bg-transparent text-sm font-extrabold text-[#00AA13] placeholder:text-[#9CA3AF] focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {members.length > 1 && (
          <div className="flex items-center justify-between gap-3 px-4 py-3.5">
            <div className="flex items-center gap-3">
              <User size={17} className="text-[#6B7280] shrink-0" />
              <span className="text-xs font-bold text-[#6B7280]">
                Dibayar oleh
              </span>
            </div>
            <select
              value={paidBy}
              onChange={(e) => setPaidBy(e.target.value)}
              className="bg-transparent text-xs font-black text-[#1A1A22] focus:outline-none text-right"
            >
              {members.map((m) => (
                <option key={m.user_id} value={m.user_id}>
                  {m.profile?.full_name || "Partner"}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Clean Uniform 2-Column Pill Category Selector */}
      <div className="rounded-[24px] bg-white p-4 shadow-[0_6px_20px_rgba(17,24,39,0.04)] border border-black/5 space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-xs font-extrabold text-[#6B7280]">Kategori</p>
          <span className="text-[11px] font-bold text-[#9CA3AF]">
            {filteredCategories.find((c) => c.id === activeCategoryId)?.name || ""}
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {filteredCategories.map((c) => {
            const selected = activeCategoryId === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setCategoryId(c.id)}
                className={cn(
                  "flex items-center gap-2 h-10 rounded-full px-3.5 text-xs font-extrabold transition active:scale-95 text-left",
                  selected
                    ? "bg-[#1A1A22] text-white shadow-xs"
                    : "bg-[#F7F5F2] text-[#374151] hover:bg-[#ECE8E4]"
                )}
              >
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{
                    backgroundColor: selected
                      ? "#F6C945"
                      : c.color || "#9CA3AF",
                  }}
                />
                <span className="truncate">{c.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      <ReceiptScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        categories={categories}
        onApplyParsedData={(data) => {
          setType(data.type);
          setAmountRaw(String(data.amount));
          setDescription(data.description);
          if (data.categoryId) setCategoryId(data.categoryId);
          if (data.date) setOccurredOn(data.date);
        }}
      />

      <VoiceTransactionModal
        isOpen={isVoiceOpen}
        onClose={() => setIsVoiceOpen(false)}
        onApplyParsedData={(data) => {
          setType(data.type);
          setAmountRaw(String(data.amount));
          if (data.voucherSaved > 0) setVoucherRaw(String(data.voucherSaved));
          setDescription(data.description);
          if (data.categoryId) setCategoryId(data.categoryId);
          setErrorMsg(null);
        }}
      />
    </form>
  );
}

"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Calendar,
  Camera,
  Check,
  FileText,
  Lock,
  Settings2,
  Sparkles,
  UserCheck,
  Users,
  Wand2,
} from "lucide-react";
import {
  transactionSchema,
  type TransactionFormValues,
} from "@/schemas/validation";
import { Category, CoupleMember, Profile, Transaction, TransactionType } from "@/types/database";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { CapyMiniIcon, PartnerAvatar } from "@/components/ui/BrandLogo";
import { ReceiptScannerModal } from "@/components/transactions/ReceiptScannerModal";
import { CategoryManagerModal } from "@/components/categories/CategoryManagerModal";
import {
  formatIDR,
  formatIDRInputDisplay,
  parseIDRInput,
} from "@/utils/currency";
import { cn } from "@/utils/cn";
import { useLanguage } from "@/hooks/useLanguage";

interface TransactionFormProps {
  currentProfile: Profile;
  members: CoupleMember[];
  categories: Category[];
  initialTransaction?: Transaction | null;
  initialOpenScanner?: boolean;
  onSubmitTransaction: (
    values: TransactionFormValues & { wallet_name?: string }
  ) => Promise<void>;
  onCancel?: () => void;
  submitLabel?: string;
}

const WALLET_PRESETS = [
  "Cash",
  "BCA",
  "Bank Jago",
  "Mandiri",
  "GoPay",
  "OVO",
  "DANA",
  "ShopeePay",
];

const QUICK_AMOUNTS = [25_000, 50_000, 100_000, 250_000, 500_000, 1_000_000];

function parseSmartQuickText(rawText: string, categories: Category[]) {
  const text = rawText.trim();
  if (!text) return null;

  let detectedAmount = 0;
  let cleanedDesc = text;

  const unitRegex =
    /(?:rp\.?\s*)?(\d+(?:[.,]\d+)?)\s*(jt|juta|rb|ribu|k)\b/i;
  const unitMatch = text.match(unitRegex);

  if (unitMatch) {
    const numPart = parseFloat(unitMatch[1].replace(",", "."));
    const unit = unitMatch[2].toLowerCase();
    if (unit === "jt" || unit === "juta") {
      detectedAmount = Math.round(numPart * 1_000_000);
    } else if (unit === "rb" || unit === "ribu" || unit === "k") {
      detectedAmount = Math.round(numPart * 1_000);
    }
    cleanedDesc = text.replace(unitMatch[0], "").trim();
  } else {
    const numberRegex = /(?:rp\.?\s*)?(\d{1,3}(?:[.,]\d{3})+|\d{4,})/i;
    const numMatch = text.match(numberRegex);
    if (numMatch) {
      const digits = numMatch[1].replace(/[^\d]/g, "");
      detectedAmount = parseInt(digits, 10) || 0;
      cleanedDesc = text.replace(numMatch[0], "").trim();
    }
  }

  const lower = text.toLowerCase();
  const isIncome =
    /(gaji|salary|bonus|thr|freelance|proyek|komisi|dividen|hadiah|gift|cuan masuk|omset)/i.test(
      lower
    );
  const detectedType: "income" | "expense" = isIncome ? "income" : "expense";

  const keywordMap: Array<{ pattern: RegExp; categoryName: string }> = isIncome
    ? [
        { pattern: /(gaji|salary|payroll)/i, categoryName: "Salary" },
        { pattern: /(bonus|thr|insentif)/i, categoryName: "Bonus" },
        {
          pattern: /(freelance|proyek|desain|coding|klien)/i,
          categoryName: "Freelance",
        },
        {
          pattern: /(usaha|bisnis|jualan|toko|omset)/i,
          categoryName: "Business",
        },
        { pattern: /(hadiah|gift|angpao|kado)/i, categoryName: "Gift" },
      ]
    : [
        {
          pattern:
            /(makan|minum|kopi|ngopi|jajan|gofood|grabfood|resto|cafe|dinner|lunch|sarapan|bakso|mie|ayam|sate|pizza|sushi|roti|matcha)/i,
          categoryName: "Food & Drinks",
        },
        {
          pattern:
            /(gojek|grab|bensin|pertamina|shell|parkir|tol|mrt|krl|transjakarta|taksi|service motor|mobil)/i,
          categoryName: "Transportation",
        },
        {
          pattern:
            /(belanja|shopee|tokopedia|tiktok shop|lazada|baju|sepatu|celana|tas|mall|uniqlo|zara|indomaret|alfamart|supermarket)/i,
          categoryName: "Shopping",
        },
        {
          pattern:
            /(nonton|bioskop|xxi|cgv|netflix|spotify|game|konser|karaoke|hiburan|timezone)/i,
          categoryName: "Entertainment",
        },
        {
          pattern:
            /(listrik|pln|wifi|indihome|biznet|air|pdam|pulsa|kuota|tagihan|kos|sewa|cicilan|bpjs|pajak)/i,
          categoryName: "Bills",
        },
        {
          pattern:
            /(obat|apotek|dokter|rs|rumah sakit|vitamin|gym|olahraga|klinik)/i,
          categoryName: "Health",
        },
        {
          pattern:
            /(skincare|salon|barber|potong rambut|parfum|makeup|spa|body care)/i,
          categoryName: "Personal Care",
        },
        {
          pattern: /(buku|kursus|kelas|kuliah|udemy|seminar|ujian)/i,
          categoryName: "Education",
        },
        {
          pattern:
            /(hotel|tiket|pesawat|kereta|liburan|staycation|bali|trip|travel)/i,
          categoryName: "Travel",
        },
      ];

  let matchedCat = categories.find((c) => c.type === detectedType);
  for (const rule of keywordMap) {
    if (rule.pattern.test(lower)) {
      const found = categories.find(
        (c) =>
          c.type === detectedType &&
          c.name.toLowerCase() === rule.categoryName.toLowerCase()
      );
      if (found) {
        matchedCat = found;
        break;
      }
    }
  }

  return {
    type: detectedType,
    amount: detectedAmount,
    categoryId: matchedCat?.id || "",
    categoryName: matchedCat?.name || "Other",
    description: cleanedDesc.replace(/^[-–—:,.\s]+|[-–—:,.\s]+$/g, "") || text,
  };
}

export function TransactionForm({
  currentProfile,
  members,
  categories,
  initialTransaction,
  initialOpenScanner = false,
  onSubmitTransaction,
  onCancel,
  submitLabel,
}: TransactionFormProps) {
  const { language, t } = useLanguage();
  const defaultType = initialTransaction?.type ?? "expense";
  const defaultCategory = useMemo(() => {
    if (initialTransaction?.category_id) return initialTransaction.category_id;
    const firstMatch = categories.find((c) => c.type === defaultType);
    return firstMatch?.id ?? "";
  }, [categories, defaultType, initialTransaction]);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<TransactionFormValues>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      type: defaultType,
      scope: initialTransaction?.scope ?? "personal",
      amount: initialTransaction?.amount ?? 0,
      category_id: defaultCategory,
      paid_by: initialTransaction?.paid_by ?? currentProfile.id,
      description: initialTransaction?.description ?? "",
      occurred_on:
        initialTransaction?.occurred_on ?? format(new Date(), "yyyy-MM-dd"),
    },
  });

  const selectedType = watch("type");
  const selectedScope = watch("scope");
  const selectedCategoryId = watch("category_id");
  const selectedPaidBy = watch("paid_by");
  const watchedAmount = watch("amount");

  const [amountDisplay, setAmountDisplay] = useState<string>(() =>
    initialTransaction?.amount
      ? formatIDRInputDisplay(initialTransaction.amount)
      : ""
  );
  const [quickSmartInput, setQuickSmartInput] = useState<string>("");
  const [smartFeedback, setSmartFeedback] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(initialOpenScanner);
  const [isCategoryManagerOpen, setIsCategoryManagerOpen] = useState(false);
  const [walletName, setWalletName] = useState<string>(
    initialTransaction?.wallet_name || ""
  );

  const handleApplyParsedReceipt = (data: {
    type: TransactionType;
    amount: number;
    categoryId?: string;
    description: string;
    date?: string;
  }) => {
    setValue("type", data.type, { shouldValidate: true });
    if (data.amount > 0) {
      setValue("amount", data.amount, { shouldValidate: true });
      setAmountDisplay(formatIDRInputDisplay(data.amount));
    }
    if (data.categoryId) {
      const catId = data.categoryId;
      setTimeout(() => {
        setValue("category_id", catId, { shouldValidate: true });
      }, 30);
    }
    if (data.description) {
      setValue("description", data.description, { shouldValidate: true });
    }
    if (data.date) {
      setValue("occurred_on", data.date, { shouldValidate: true });
    }
    setSmartFeedback(
      language === "en"
        ? `Struk/transfer terbaca: ${data.description} • ${formatIDR(data.amount)}`
        : `Struk/transfer terbaca: ${data.description} • ${formatIDR(data.amount)}`
    );
  };

  const filteredCategories = useMemo(
    () => categories.filter((c) => c.type === selectedType),
    [categories, selectedType]
  );

  useEffect(() => {
    const validForType = filteredCategories.some(
      (c) => c.id === selectedCategoryId
    );
    if (!validForType && filteredCategories.length > 0) {
      setValue("category_id", filteredCategories[0].id, {
        shouldValidate: true,
      });
    }
  }, [filteredCategories, selectedCategoryId, setValue]);

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const numeric = parseIDRInput(e.target.value);
    setValue("amount", numeric, { shouldValidate: true });
    setAmountDisplay(numeric > 0 ? formatIDRInputDisplay(numeric) : "");
  };

  const handleQuickAddAmount = (delta: number) => {
    const next = (Number(watchedAmount) || 0) + delta;
    setValue("amount", next, { shouldValidate: true });
    setAmountDisplay(formatIDRInputDisplay(next));
  };

  const handleApplySmartInput = () => {
    const parsed = parseSmartQuickText(quickSmartInput, categories);
    if (!parsed) return;

    setValue("type", parsed.type, { shouldValidate: true });
    if (parsed.amount > 0) {
      setValue("amount", parsed.amount, { shouldValidate: true });
      setAmountDisplay(formatIDRInputDisplay(parsed.amount));
    }
    if (parsed.categoryId) {
      setTimeout(() => {
        setValue("category_id", parsed.categoryId, { shouldValidate: true });
      }, 20);
    }
    if (parsed.description) {
      setValue("description", parsed.description, { shouldValidate: true });
    }
    setSmartFeedback(
      `Capy mendeteksi: ${
        parsed.type === "income" ? "Pemasukan" : "Pengeluaran"
      } • ${parsed.categoryName} ${
        parsed.amount > 0 ? `• ${formatIDR(parsed.amount)}` : ""
      }`
    );
  };

  const onFormSubmit = async (values: TransactionFormValues) => {
    setSubmitError(null);
    try {
      await onSubmitTransaction({
        ...values,
        wallet_name: walletName.trim() || undefined,
      });
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Gagal menyimpan transaksi."
      );
    }
  };

  return (
    <>
      <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
      {submitError && (
        <div className="rounded-2xl border-2 border-d2-dark bg-d2-coral-light p-4 text-sm font-black text-d2-dark shadow-neo-sm">
          {submitError}
        </div>
      )}

      {/* 0. CATAT KILAT BY CAPY (Smart Text / Struk Auto-Parser) */}
      {!initialTransaction && (
        <div className="rounded-3xl border-[2.5px] border-d2-dark bg-d2-lavender p-4 sm:p-5 shadow-neo-sm space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-black uppercase tracking-wider text-d2-dark">
              <Wand2 size={14} className="shrink-0" />
              <span>{t.catatKilatTitle}</span>
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsReceiptModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full border-2 border-d2-dark bg-d2-coral px-3 py-1 text-[11px] font-black text-white shadow-neo-sm hover:bg-d2-coral-dark transition active:translate-y-0.5"
              >
                <Camera size={13} strokeWidth={2.5} />
                <span>
                  {language === "en"
                    ? "Scan Receipt / Transfer"
                    : "Scan Bukti Transfer / Struk"}
                </span>
              </button>

              <span className="inline-flex items-center justify-center text-center whitespace-nowrap shrink-0 rounded-full border-2 border-d2-dark bg-d2-butter px-3 py-0.5 text-[10px] font-black text-d2-dark">
                {t.autoFillPintar}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={quickSmartInput}
              onChange={(e) => setQuickSmartInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleApplySmartInput();
                }
              }}
              placeholder={t.quickInputPlaceholder}
              className="flex-1 rounded-2xl border-2 border-d2-dark bg-white px-4 py-2.5 text-xs sm:text-sm font-extrabold text-d2-dark placeholder:text-d2-muted/60 focus:outline-none"
            />
            <button
              type="button"
              onClick={handleApplySmartInput}
              className="inline-flex items-center justify-center gap-1.5 rounded-2xl border-2 border-d2-dark bg-d2-dark px-4 py-2.5 text-xs font-black text-white shadow-neo-sm transition hover:bg-d2-dark/90 shrink-0"
            >
              <Sparkles size={14} />
              <span>{t.isiOtomatis}</span>
            </button>
          </div>

          {smartFeedback && (
            <p className="inline-flex items-center gap-1.5 text-xs font-black text-d2-dark">
              <CapyMiniIcon variant="star" size={18} />
              <span>{smartFeedback}</span>
            </p>
          )}
        </div>
      )}

      {/* 0.5. CAKUPAN KEUANGAN: BERSAMA VS PRIBADI */}
      <div className="rounded-3xl border-[2.5px] border-d2-dark bg-[#FFFDF7] p-3.5 sm:p-4 shadow-neo-sm space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-xl border-2 border-d2-dark bg-d2-butter text-xs font-black shadow-neo-sm shrink-0">
              {selectedScope === "personal" ? "🔒" : "👥"}
            </span>
            <div>
              <span className="block text-xs font-black uppercase tracking-wider text-d2-dark">
                {language === "en" ? "Financial Scope" : "Cakupan Keuangan"}
              </span>
              <p className="text-[11px] font-bold text-d2-muted">
                {selectedScope === "personal"
                  ? language === "en"
                    ? "Private: Only visible to you, 100% hidden from partner"
                    : "Pribadi: Hanya bisa dilihat olehmu, rahasia dari pasangan!"
                  : language === "en"
                  ? "Shared: Visible to both partners in couple workspace"
                  : "Bersama: Terbuka untuk berdua di ruang pasangan"}
              </p>
            </div>
          </div>

          <span
            className={cn(
              "rounded-full border-2 border-d2-dark px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider shrink-0",
              selectedScope === "personal"
                ? "bg-d2-lavender text-d2-dark"
                : "bg-d2-mint text-d2-dark"
            )}
          >
            {selectedScope === "personal" ? "🔒 Rahasia / Pribadi" : "👥 Bersama Pasangan"}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              setValue("scope", "personal", { shouldValidate: true });
              setValue("paid_by", currentProfile.id, { shouldValidate: true });
            }}
            className={cn(
              "flex items-center justify-center gap-2 rounded-2xl border-2 p-2.5 text-xs sm:text-sm font-black transition active:translate-y-0.5",
              selectedScope === "personal"
                ? "border-d2-dark bg-d2-lavender text-d2-dark shadow-neo-sm"
                : "border-d2-dark/20 bg-white text-d2-muted hover:border-d2-dark"
            )}
          >
            <Lock size={14} strokeWidth={2.6} className="shrink-0" />
            <span>Keuangan Pribadi 🔒</span>
          </button>

          <button
            type="button"
            onClick={() => setValue("scope", "shared", { shouldValidate: true })}
            className={cn(
              "flex items-center justify-center gap-2 rounded-2xl border-2 p-2.5 text-xs sm:text-sm font-black transition active:translate-y-0.5",
              selectedScope === "shared"
                ? "border-d2-dark bg-d2-mint text-d2-dark shadow-neo-sm"
                : "border-d2-dark/20 bg-white text-d2-muted hover:border-d2-dark"
            )}
          >
            <Users size={15} strokeWidth={2.6} className="shrink-0" />
            <span>Keuangan Bersama</span>
          </button>
        </div>
      </div>

      {/* 1. Transaction Type Selector */}
      <div>
        <label className="block text-xs font-black uppercase tracking-wider text-d2-muted mb-2">
          {t.jenisTransaksi}
        </label>
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={() => setValue("type", "expense", { shouldValidate: true })}
            className={cn(
              "flex items-center justify-center gap-1.5 sm:gap-2.5 rounded-2xl border-[2.5px] py-3 sm:py-3.5 px-2.5 sm:px-4 font-display text-xs sm:text-sm font-black transition",
              selectedType === "expense"
                ? "border-d2-dark bg-d2-coral-light text-d2-dark shadow-neo-sm"
                : "border-d2-dark/25 bg-white text-d2-muted hover:border-d2-dark"
            )}
          >
            <ArrowUpRight size={16} strokeWidth={2.6} className="shrink-0" />
            <span className="truncate">
              {t.pengeluaran} <span className="hidden sm:inline">({language === "en" ? "Spending / Bills" : "Jajan / Bayar"})</span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => setValue("type", "income", { shouldValidate: true })}
            className={cn(
              "flex items-center justify-center gap-1.5 sm:gap-2.5 rounded-2xl border-[2.5px] py-3 sm:py-3.5 px-2.5 sm:px-4 font-display text-xs sm:text-sm font-black transition",
              selectedType === "income"
                ? "border-d2-dark bg-d2-mint text-d2-dark shadow-neo-sm"
                : "border-d2-dark/25 bg-white text-d2-muted hover:border-d2-dark"
            )}
          >
            <ArrowDownLeft size={16} strokeWidth={2.6} className="shrink-0" />
            <span className="truncate">
              {t.pemasukan} <span className="hidden sm:inline">({language === "en" ? "Earnings" : "Cuan Masuk"})</span>
            </span>
          </button>
        </div>
      </div>

      {/* 2. IDR Amount Input */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="block text-xs font-black uppercase tracking-wider text-d2-muted">
            {t.nominalRupiah}
          </label>
          {watchedAmount > 0 && (
            <span className="text-xs font-black text-d2-dark">
              {t.terbaca}: {formatIDR(watchedAmount)}
            </span>
          )}
        </div>

        <div className="relative flex items-center rounded-2xl border-[2.5px] border-d2-dark bg-white px-4 py-3.5 shadow-neo-sm focus-within:ring-2 focus-within:ring-d2-butter">
          <span className="font-display text-xl font-black text-d2-dark mr-2 select-none">
            Rp
          </span>
          <input
            type="text"
            inputMode="numeric"
            placeholder="1.500.000"
            value={amountDisplay}
            onChange={handleAmountChange}
            className="w-full bg-transparent font-display text-2xl font-black text-d2-dark placeholder:text-d2-muted/40 focus:outline-none"
          />
          {watchedAmount > 0 && (
            <button
              type="button"
              onClick={() => {
                setValue("amount", 0);
                setAmountDisplay("");
              }}
              className="text-xs font-black text-d2-muted hover:text-d2-dark ml-2"
            >
              Reset
            </button>
          )}
        </div>
        {errors.amount && (
          <p className="mt-1.5 text-xs font-black text-d2-coral-dark">
            {errors.amount.message}
          </p>
        )}

        {/* Quick IDR Chips */}
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {QUICK_AMOUNTS.map((amt) => (
            <button
              key={amt}
              type="button"
              onClick={() => handleQuickAddAmount(amt)}
              className="rounded-xl border-2 border-d2-dark bg-d2-cream px-2.5 py-1 text-xs font-black text-d2-dark transition hover:bg-d2-butter"
            >
              +{formatIDR(amt)}
            </button>
          ))}
        </div>
      </div>

      {/* 3. Category Grid */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <label className="block text-xs font-black uppercase tracking-wider text-d2-muted">
            Pilih Kategori{" "}
            {selectedType === "expense" ? "Pengeluaran" : "Pemasukan"}
          </label>
          <button
            type="button"
            onClick={() => setIsCategoryManagerOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full border-2 border-d2-dark bg-d2-butter px-3 py-1 text-xs font-black text-d2-dark shadow-neo-sm hover:bg-d2-butter-warm active:translate-y-0.5 transition"
          >
            <Settings2 size={13} strokeWidth={2.5} />
            <span>Kelola Kategori</span>
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
          {filteredCategories.map((cat) => {
            const isSelected = selectedCategoryId === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() =>
                  setValue("category_id", cat.id, { shouldValidate: true })
                }
                className={cn(
                  "group flex flex-col items-center gap-2 rounded-2xl border-2 p-3 text-center transition",
                  isSelected
                    ? "border-d2-dark bg-d2-butter shadow-neo-sm -translate-y-0.5"
                    : "border-d2-dark/20 bg-white hover:border-d2-dark"
                )}
              >
                <CategoryIcon
                  iconName={cat.icon}
                  categoryName={cat.name}
                  color={cat.color}
                  size="md"
                />
                <span className="text-xs font-black text-d2-dark line-clamp-1">
                  {cat.name}
                </span>
              </button>
            );
          })}
        </div>
        {errors.category_id && (
          <p className="mt-1.5 text-xs font-black text-d2-coral-dark">
            {errors.category_id.message}
          </p>
        )}
      </div>

      {/* 4. Paid By / Received By vs Created By */}
      <div className="rounded-3xl border-[2.5px] border-d2-dark bg-d2-cream p-4 shadow-neo-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <UserCheck size={16} className="text-d2-dark" />
            <span className="text-xs font-black uppercase tracking-wider text-d2-dark">
              {language === "en"
                ? selectedType === "expense"
                  ? "Who Paid For This Expense?"
                  : "Who Received This Income?"
                : selectedType === "expense"
                ? "Siapa yang Membayar Pengeluaran Ini?"
                : "Siapa yang Menerima Pemasukan Ini?"}
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white border-2 border-d2-dark px-2.5 py-0.5 text-[11px] font-extrabold text-d2-dark">
            <Sparkles size={11} className="text-d2-coral" />
            {t.dicatatOleh}{" "}
            <strong>
              {initialTransaction?.creator_profile?.full_name ||
                currentProfile.full_name}
            </strong>
          </span>
        </div>

        {selectedScope === "personal" && (
          <div className="mb-3 rounded-xl border-2 border-d2-dark bg-d2-lavender p-2.5 text-xs font-bold text-d2-dark flex items-center gap-2">
            <Lock size={14} className="shrink-0" />
            <span>
              Transaksi pribadi otomatis diatribusikan ke kamu ({currentProfile.full_name}) dan tidak dibagikan ke pasangan.
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {members.map((member) => {
            const memberProfile = member.profile;
            const isSelected = selectedPaidBy === member.user_id;
            const isMe = member.user_id === currentProfile.id;
            const isDisabled = selectedScope === "personal" && !isMe;

            return (
              <button
                key={member.user_id}
                type="button"
                disabled={isDisabled}
                onClick={() => {
                  if (!isDisabled) {
                    setValue("paid_by", member.user_id, { shouldValidate: true });
                  }
                }}
                className={cn(
                  "flex items-center justify-between rounded-2xl border-2 p-3 text-left transition",
                  isSelected
                    ? "border-d2-dark bg-d2-butter shadow-neo-sm"
                    : "border-d2-dark/25 bg-white hover:border-d2-dark",
                  isDisabled && "opacity-40 cursor-not-allowed hover:border-d2-dark/25"
                )}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <PartnerAvatar profile={memberProfile} size="md" />
                  <div className="min-w-0">
                    <p className="text-sm font-black text-d2-dark truncate">
                      {memberProfile?.full_name || "Partner"}{" "}
                      {isMe && (
                        <span className="text-xs font-extrabold text-d2-dark/70">
                          ({t.kamuLabel})
                        </span>
                      )}
                    </p>
                    <p className="text-xs font-bold text-d2-muted capitalize">
                      {selectedType === "expense"
                        ? t.dibayarOleh
                        : t.diterimaOleh}{" "}
                      {member.role}
                    </p>
                  </div>
                </div>
                {isSelected && (
                  <span className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-d2-dark bg-d2-mint text-d2-dark">
                    <Check size={14} strokeWidth={3} />
                  </span>
                )}
              </button>
            );
          })}
        </div>
        {errors.paid_by && (
          <p className="mt-1.5 text-xs font-black text-d2-coral-dark">
            {errors.paid_by.message}
          </p>
        )}
      </div>

      {/* 4b. Wallet / Payment Source Selector */}
      <div>
        <label className="block text-xs font-black uppercase tracking-wider text-d2-muted mb-2">
          💳 Sumber Dana / Dompet (Opsional)
        </label>
        <div className="flex flex-wrap gap-1.5">
          {WALLET_PRESETS.map((w) => {
            const active = walletName === w;
            return (
              <button
                key={w}
                type="button"
                onClick={() => setWalletName(active ? "" : w)}
                className={cn(
                  "rounded-xl border-2 px-3 py-1.5 text-xs font-black transition-transform duration-75 active:scale-95",
                  active
                    ? "border-d2-dark bg-d2-butter text-d2-dark shadow-neo-sm"
                    : "border-d2-dark/25 bg-white text-d2-dark hover:border-d2-dark"
                )}
              >
                {w}
              </button>
            );
          })}
        </div>
      </div>

      {/* 5. Description & Date */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="sm:col-span-2">
          <label className="block text-xs font-black uppercase tracking-wider text-d2-muted mb-2">
            {t.deskripsiTransaksi}
          </label>
          <div className="flex items-center rounded-2xl border-2 border-d2-dark bg-white px-3.5 py-3 shadow-neo-sm">
            <FileText size={17} className="text-d2-muted mr-2.5 shrink-0" />
            <input
              type="text"
              placeholder={
                selectedType === "expense"
                  ? (language === "en" ? "e.g. Dinner date at Kemang, electricity bills..." : "Contoh: Dinner date di Kemang, bayar listrik PLN...")
                  : (language === "en" ? "e.g. Monthly salary, UI/UX design freelance..." : "Contoh: Gaji bulanan, proyek desain UI/UX...")
              }
              {...register("description")}
              className="w-full bg-transparent text-sm font-extrabold text-d2-dark placeholder:text-d2-muted/50 focus:outline-none"
            />
          </div>
          {errors.description && (
            <p className="mt-1.5 text-xs font-black text-d2-coral-dark">
              {errors.description.message}
            </p>
          )}
        </div>

        <div>
          <label className="block text-xs font-black uppercase tracking-wider text-d2-muted mb-2">
            {t.tanggalTransaksi}
          </label>
          <div className="flex items-center rounded-2xl border-2 border-d2-dark bg-white px-3.5 py-3 shadow-neo-sm">
            <Calendar size={17} className="text-d2-muted mr-2.5 shrink-0" />
            <input
              type="date"
              {...register("occurred_on")}
              className="w-full bg-transparent text-sm font-extrabold text-d2-dark focus:outline-none"
            />
          </div>
          {errors.occurred_on && (
            <p className="mt-1.5 text-xs font-black text-d2-coral-dark">
              {errors.occurred_on.message}
            </p>
          )}
        </div>
      </div>

      {/* 6. Actions */}
      <div className="flex items-center justify-end gap-3 pt-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-2xl border-2 border-d2-dark bg-white px-5 py-3 text-sm font-black text-d2-dark shadow-neo-sm transition hover:bg-d2-cream"
          >
            {t.batal}
          </button>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center justify-center gap-2 rounded-2xl border-[2.5px] border-d2-dark bg-d2-dark px-6 py-3.5 font-display text-sm font-black text-white shadow-neo-sm transition hover:-translate-y-0.5 disabled:opacity-50"
        >
          <span>
            {isSubmitting
              ? (language === "en" ? "Saving..." : "Menyimpan...")
              : submitLabel ||
                (initialTransaction ? (language === "en" ? "Update Transaction" : "Update Transaksi") : t.simpanTransaksi)}
          </span>
        </button>
      </div>
    </form>

    <ReceiptScannerModal
      isOpen={isReceiptModalOpen}
      onClose={() => setIsReceiptModalOpen(false)}
      categories={categories}
      onApplyParsedData={handleApplyParsedReceipt}
    />

    <CategoryManagerModal
      isOpen={isCategoryManagerOpen}
      onClose={() => setIsCategoryManagerOpen(false)}
      defaultType={selectedType}
      onCategoryCreated={(newCat) => {
        setValue("category_id", newCat.id, { shouldValidate: true });
      }}
    />
  </>
  );
}

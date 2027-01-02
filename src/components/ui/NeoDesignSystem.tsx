"use client";

import React from "react";
import Link from "next/link";
import { addMonths, format, parseISO, subMonths } from "date-fns";
import {
  ArrowLeft,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Edit3,
  Eye,
  EyeOff,
  Settings,
  Trash2,
  UserCheck,
} from "lucide-react";
import {
  CapyLaptopIllustration,
  CapyMascotPose,
  CapyMiniIcon,
  getCapyVariantForName,
} from "@/components/ui/BrandLogo";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { CapyNavIcon } from "@/components/ui/CapyNavIcon";
import { TransactionType } from "@/types/database";
import { formatIDR } from "@/utils/currency";
import { cn } from "@/utils/cn";
import { useLanguage } from "@/hooks/useLanguage";
import { useDesignTheme } from "@/hooks/useDesignTheme";

// ============================================================================
// 1. NEO CARD
// ============================================================================
export type NeoCardVariant =
  | "white"
  | "mint"
  | "coral"
  | "lavender"
  | "butter"
  | "cream";

interface NeoCardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: NeoCardVariant;
  shadowSize?: "sm" | "md" | "lg";
  children: React.ReactNode;
}

const CARD_VARIANT_STYLES: Record<NeoCardVariant, string> = {
  white: "bg-white text-d2-dark",
  mint: "bg-d2-mint text-d2-dark",
  coral: "bg-d2-coral-card text-d2-dark",
  lavender: "bg-d2-lavender text-d2-dark",
  butter: "bg-d2-butter text-d2-dark",
  cream: "bg-d2-cream text-d2-dark",
};

const CRESO_CARD_VARIANT_STYLES: Record<NeoCardVariant, string> = {
  white: "bg-white text-[#0B0B0D]",
  mint: "bg-[#CDFF00] text-[#0B0B0D]",
  coral: "bg-[#FF2B7A] text-white",
  lavender: "bg-[#A97BFF] text-white",
  butter: "bg-[#CDFF00] text-[#0B0B0D]",
  cream: "bg-[#F8F9FB] text-[#0B0B0D]",
};

export function NeoCard({
  variant = "white",
  shadowSize = "md",
  className,
  children,
  ...props
}: NeoCardProps) {
  const { isCreso } = useDesignTheme();
  const shadowClass = isCreso
    ? "shadow-[0_6px_24px_rgba(11,11,13,0.06)]"
    : shadowSize === "sm"
    ? "shadow-neo-sm"
    : shadowSize === "lg"
    ? "shadow-neo-lg"
    : "shadow-neo";

  return (
    <div
      className={cn(
        isCreso
          ? "rounded-3xl border-[1.5px] border-[#0B0B0D]/15 p-4 sm:p-6 min-w-0"
          : "rounded-2xl sm:rounded-3xl border-[2.5px] border-d2-dark p-4 sm:p-6 min-w-0",
        isCreso ? CRESO_CARD_VARIANT_STYLES[variant] : CARD_VARIANT_STYLES[variant],
        shadowClass,
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

// ============================================================================
// 2. NEO BUTTON
// ============================================================================
export type NeoButtonVariant =
  | "black"
  | "coral"
  | "mint"
  | "lavender"
  | "butter"
  | "white";

interface NeoButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: NeoButtonVariant;
  size?: "sm" | "md" | "lg";
  children: React.ReactNode;
}

const BUTTON_VARIANT_STYLES: Record<NeoButtonVariant, string> = {
  black: "bg-d2-dark text-white hover:bg-neutral-800",
  coral: "bg-d2-coral-card text-d2-dark hover:bg-d2-coral",
  mint: "bg-d2-mint text-d2-dark hover:bg-emerald-400",
  lavender: "bg-d2-lavender text-d2-dark hover:bg-purple-300",
  butter: "bg-d2-butter text-d2-dark hover:bg-d2-butter-warm",
  white: "bg-white text-d2-dark hover:bg-d2-cream",
};

const CRESO_BUTTON_VARIANT_STYLES: Record<NeoButtonVariant, string> = {
  black: "bg-[#0B0B0D] text-white hover:bg-[#1E1E24]",
  coral: "bg-[#FF2B7A] text-white hover:bg-[#E01F68]",
  mint: "bg-[#CDFF00] text-[#0B0B0D] hover:bg-[#BEEB00]",
  lavender: "bg-[#A97BFF] text-white hover:bg-[#9360F5]",
  butter: "bg-[#CDFF00] text-[#0B0B0D] hover:bg-[#BEEB00]",
  white: "bg-white text-[#0B0B0D] hover:bg-[#F5F6F8]",
};

export function NeoButton({
  variant = "black",
  size = "md",
  className,
  children,
  ...props
}: NeoButtonProps) {
  const { isCreso } = useDesignTheme();
  const sizeClass =
    size === "sm"
      ? "min-h-[44px] sm:min-h-0 px-3.5 py-2 text-xs rounded-2xl"
      : size === "lg"
      ? "min-h-[48px] px-6 py-4 text-base rounded-2xl"
      : "min-h-[44px] px-5 py-3 text-sm rounded-2xl";

  return (
    <button
      className={cn(
        isCreso
          ? "inline-flex items-center justify-center gap-2 border-[1.5px] border-[#0B0B0D] font-display font-bold shadow-[0_3px_10px_rgba(11,11,13,0.08)] transition-all duration-150 hover:-translate-y-0.5 active:scale-[0.98] disabled:opacity-50"
          : "inline-flex items-center justify-center gap-2 border-[2.5px] border-d2-dark font-display font-extrabold shadow-neo-sm transition-transform duration-75 ease-out hover:-translate-y-0.5 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:opacity-50",
        isCreso ? CRESO_BUTTON_VARIANT_STYLES[variant] : BUTTON_VARIANT_STYLES[variant],
        sizeClass,
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

// ============================================================================
// 3. NEO SEGMENTED PILL TABS (Like "💵 Arus Kas | 🪙 Kekayaan & Portofolio")
// ============================================================================
export interface SegmentedTabItem<T extends string = string> {
  id: T;
  label: string;
  emoji?: string;
}

interface NeoSegmentedTabsProps<T extends string> {
  options: SegmentedTabItem<T>[];
  activeId: T;
  onChange: (tabId: T) => void;
  className?: string;
}

export function NeoSegmentedTabs<T extends string>({
  options,
  activeId,
  onChange,
  className,
}: NeoSegmentedTabsProps<T>) {
  const { isCreso } = useDesignTheme();
  return (
    <div
      className={cn(
        isCreso
          ? "grid rounded-full border-[1.5px] border-[#0B0B0D]/15 bg-[#F5F6F8] p-1 overflow-hidden"
          : "grid rounded-full border-[2.5px] border-d2-dark bg-white p-1 shadow-neo-sm overflow-hidden",
        options.length === 2
          ? "grid-cols-2"
          : options.length === 3
          ? "grid-cols-3"
          : "grid-cols-2 sm:grid-cols-4",
        className
      )}
    >
      {options.map((tab) => {
        const isActive = activeId === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={cn(
              "flex items-center justify-center gap-1.5 sm:gap-2 rounded-full py-2 sm:py-2.5 px-2.5 sm:px-4 font-display text-[11px] sm:text-sm font-extrabold transition-all min-w-0",
              isCreso
                ? isActive
                  ? "bg-[#2219E3] text-white shadow-sm"
                  : "bg-transparent text-[#0B0B0D] hover:bg-white/70"
                : isActive
                ? "bg-d2-dark text-white shadow-sm"
                : "bg-transparent text-d2-dark hover:bg-d2-cream"
            )}
          >
            {tab.emoji && <span className="shrink-0">{tab.emoji}</span>}
            <span className="truncate">{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}

// ============================================================================
// 4. SUMMARY KPI 3-COLUMN CARDS (Mint, Coral, Butter Yellow + Formula Caption)
// ============================================================================
export interface SummaryKpiPartnerItem {
  userId: string;
  name: string;
  incomeFormatted: string;
  expenseFormatted: string;
  netFormatted: string;
}

interface SummaryKpiGridProps {
  incomeFormatted?: string;
  expenseFormatted?: string;
  netFormatted?: string;
  income?: number;
  expense?: number;
  netCashFlow?: number;
  isPrivacyMode?: boolean;
  onTogglePrivacy?: () => void;
  incomeLabel?: string;
  expenseLabel?: string;
  netLabel?: string;
  partnerSplits?: SummaryKpiPartnerItem[];
}

export function SummaryKpiGrid({
  incomeFormatted,
  expenseFormatted,
  netFormatted,
  income = 0,
  expense = 0,
  netCashFlow = 0,
  isPrivacyMode = false,
  onTogglePrivacy,
  incomeLabel,
  expenseLabel,
  netLabel,
  partnerSplits = [],
}: SummaryKpiGridProps) {
  const { t } = useLanguage();
  const { isCreso } = useDesignTheme();
  const effectiveIncomeLabel = incomeLabel || t.pemasukan;
  const effectiveExpenseLabel = expenseLabel || t.pengeluaran;
  const effectiveNetLabel = netLabel || "Sisa Saldo";
  // Defensively deduplicate partner splits by userId
  const uniquePartnerSplits = React.useMemo(() => {
    const map = new Map<string, (typeof partnerSplits)[0]>();
    partnerSplits.forEach((p) => {
      if (p && p.userId) map.set(p.userId, p);
    });
    return Array.from(map.values());
  }, [partnerSplits]);

  const displayIncome =
    incomeFormatted ?? (isPrivacyMode ? "Rp ••••••" : formatIDR(income));
  const displayExpense =
    expenseFormatted ?? (isPrivacyMode ? "Rp ••••••" : formatIDR(expense));
  const displayNet =
    netFormatted ?? (isPrivacyMode ? "Rp ••••••" : formatIDR(netCashFlow));

  if (isCreso) {
    return (
      <div className="space-y-3">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {/* Creso Two-Tone Stat Card 1: Income */}
          <div className="overflow-hidden rounded-3xl border-[1.5px] border-[#0B0B0D]/15 bg-white shadow-[0_6px_20px_rgba(11,11,13,0.05)] flex flex-col justify-between">
            <div className="bg-[#0B0B0D] px-3.5 py-2.5 flex items-center justify-between">
              <p className="text-[11px] font-bold text-white tracking-wide">
                {effectiveIncomeLabel}
              </p>
              <span className="h-2 w-2 rounded-full bg-[#CDFF00]" />
            </div>
            <div className="p-3.5 sm:p-4">
              <p className="font-display text-base sm:text-xl font-black text-[#0B0B0D] break-words leading-tight tabular-nums">
                {displayIncome}
              </p>
              {uniquePartnerSplits.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1">
                  {uniquePartnerSplits.map((p) => (
                    <span
                      key={`creso-inc-${p.userId}`}
                      className="inline-flex items-center gap-1 rounded-full bg-[#CDFF00]/40 px-2 py-0.5 text-[10px] font-bold text-[#0B0B0D]"
                    >
                      <span>{p.name.split(" ")[0]}:</span>
                      <span>{p.incomeFormatted}</span>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Creso Two-Tone Stat Card 2: Expense */}
          <div className="overflow-hidden rounded-3xl border-[1.5px] border-[#0B0B0D]/15 bg-white shadow-[0_6px_20px_rgba(11,11,13,0.05)] flex flex-col justify-between">
            <div className="bg-[#0B0B0D] px-3.5 py-2.5 flex items-center justify-between">
              <p className="text-[11px] font-bold text-white tracking-wide">
                {effectiveExpenseLabel}
              </p>
              <span className="h-2 w-2 rounded-full bg-[#FF2B7A]" />
            </div>
            <div className="p-3.5 sm:p-4">
              <p className="font-display text-base sm:text-xl font-black text-[#0B0B0D] break-words leading-tight tabular-nums">
                {displayExpense}
              </p>
              {uniquePartnerSplits.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1">
                  {uniquePartnerSplits.map((p) => (
                    <span
                      key={`creso-exp-${p.userId}`}
                      className="inline-flex items-center gap-1 rounded-full bg-[#FF2B7A]/15 px-2 py-0.5 text-[10px] font-bold text-[#FF2B7A]"
                    >
                      <span>{p.name.split(" ")[0]}:</span>
                      <span>{p.expenseFormatted}</span>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Creso Two-Tone Stat Card 3: Net */}
          <div className="col-span-2 sm:col-span-1 overflow-hidden rounded-3xl border-[1.5px] border-[#0B0B0D] bg-[#CDFF00] shadow-[0_6px_20px_rgba(11,11,13,0.06)] flex flex-col justify-between">
            <div className="bg-[#0B0B0D] px-3.5 py-2.5 flex items-center justify-between">
              <p className="text-[11px] font-bold text-white tracking-wide">
                {effectiveNetLabel}
              </p>
              {onTogglePrivacy && (
                <button
                  type="button"
                  onClick={onTogglePrivacy}
                  className="text-white/80 hover:text-white transition"
                >
                  {isPrivacyMode ? <EyeOff size={13} /> : <Eye size={13} />}
                </button>
              )}
            </div>
            <div className="p-3.5 sm:p-4">
              <p className="font-display text-lg sm:text-xl font-black text-[#0B0B0D] break-words leading-tight tabular-nums">
                {displayNet}
              </p>
              {uniquePartnerSplits.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1">
                  {uniquePartnerSplits.map((p) => (
                    <span
                      key={`creso-net-${p.userId}`}
                      className="inline-flex items-center gap-1 rounded-full bg-white/80 px-2 py-0.5 text-[10px] font-bold text-[#0B0B0D]"
                    >
                      <span>{p.name.split(" ")[0]}:</span>
                      <span>{p.netFormatted}</span>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* 3 KPI CARDS */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-4">
        {/* Card 1: Pemasukan (Mint Green) */}
        <div className="rounded-2xl sm:rounded-3xl border-[2.5px] border-d2-dark bg-d2-mint p-3 sm:p-5 shadow-neo flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-[10px] sm:text-sm font-black text-d2-dark uppercase tracking-wider">
                {effectiveIncomeLabel}
              </p>
            </div>

            <p className="mt-2 font-display text-base sm:text-2xl font-black text-d2-dark break-words leading-tight">
              {displayIncome}
            </p>
          </div>

          {/* Partner Breakdown */}
          {uniquePartnerSplits.length > 0 && (
            <div className="mt-3 pt-2.5 border-t border-d2-dark/15 flex flex-wrap items-center justify-between gap-1.5">
              {uniquePartnerSplits.map((p) => (
                <div
                  key={`inc-split-${p.userId}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/80 border border-d2-dark/30 px-2 py-0.5 text-[10px] sm:text-[11px] font-black text-d2-dark"
                >
                  <span className="text-d2-muted font-extrabold">{p.name.split(" ")[0]}:</span>
                  <span>{p.incomeFormatted}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Card 2: Pengeluaran (Coral Salmon) */}
        <div className="rounded-2xl sm:rounded-3xl border-[2.5px] border-d2-dark bg-d2-coral-card p-3 sm:p-5 shadow-neo flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-[10px] sm:text-sm font-black text-d2-dark uppercase tracking-wider">
                {effectiveExpenseLabel}
              </p>
            </div>

            <p className="mt-2 font-display text-base sm:text-2xl font-black text-d2-dark break-words leading-tight">
              {displayExpense}
            </p>
          </div>

          {/* Partner Breakdown */}
          {uniquePartnerSplits.length > 0 && (
            <div className="mt-3 pt-2.5 border-t border-d2-dark/15 flex flex-wrap items-center justify-between gap-1.5">
              {uniquePartnerSplits.map((p) => (
                <div
                  key={`exp-split-${p.userId}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/80 border border-d2-dark/30 px-2 py-0.5 text-[10px] sm:text-[11px] font-black text-d2-dark"
                >
                  <span className="text-d2-muted font-extrabold">{p.name.split(" ")[0]}:</span>
                  <span>{p.expenseFormatted}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Card 3: Selisih / Sisa Saldo (Butter Yellow) */}
        <div className="col-span-2 sm:col-span-1 rounded-2xl sm:rounded-3xl border-[2.5px] border-d2-dark bg-d2-butter p-3 sm:p-5 shadow-neo flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <p className="text-[10px] sm:text-sm font-black text-d2-dark uppercase tracking-wider">
                  {effectiveNetLabel}
                </p>
                {onTogglePrivacy && (
                  <button
                    type="button"
                    onClick={onTogglePrivacy}
                    title={
                      isPrivacyMode ? "Tampilkan nominal" : "Sensor nominal saldo"
                    }
                    className="text-d2-dark/70 hover:text-d2-dark transition shrink-0"
                  >
                    {isPrivacyMode ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                )}
              </div>
            </div>

            <p className="mt-2 font-display text-lg sm:text-2xl font-black text-d2-dark break-words leading-tight">
              {displayNet}
            </p>
          </div>

          {/* Partner Breakdown */}
          {uniquePartnerSplits.length > 0 && (
            <div className="mt-3 pt-2.5 border-t border-d2-dark/15 flex flex-wrap items-center justify-between gap-1.5">
              {uniquePartnerSplits.map((p) => (
                <div
                  key={`net-split-${p.userId}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/80 border border-d2-dark/30 px-2 py-0.5 text-[10px] sm:text-[11px] font-black text-d2-dark"
                >
                  <span className="text-d2-muted font-extrabold">{p.name.split(" ")[0]}:</span>
                  <span>{p.netFormatted}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <p className="text-center text-xs font-bold text-d2-muted">
        💡 Sisa Saldo = Pemasukan dikurangi Pengeluaran periode ini
      </p>
    </div>
  );
}

// ============================================================================
// 5. CAPY & BARA AI SUMMARY CARD (Soft Lavender with Twin Couple Capybara)
// ============================================================================
interface CapyAiSummaryCardProps {
  title?: string;
  message: string;
  badgeText?: string;
  mascotPose?: CapyMascotPose | "couple";
  rightSlot?: React.ReactNode;
}

export function CapyAiSummaryCard({
  title = "Capy & Bara AI Summary",
  message,
  badgeText,
  rightSlot,
}: CapyAiSummaryCardProps) {
  const { isCreso } = useDesignTheme();
  return (
    <div
      className={cn(
        isCreso
          ? "relative overflow-hidden rounded-3xl border-[1.5px] border-[#0B0B0D] bg-[#A97BFF] p-4 sm:p-6 text-white shadow-[0_8px_24px_rgba(169,123,255,0.28)]"
          : "rounded-2xl sm:rounded-3xl border-[2.5px] border-d2-dark bg-d2-lavender p-4 sm:p-6 shadow-neo"
      )}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/mascots/capy-couple-boba-new.png" alt="Capy dan Bara" className="h-16 w-16 shrink-0 object-contain sm:h-20 sm:w-20" />
          <div className="min-w-0">
            {badgeText && (
              <span
                className={cn(
                  "inline-block rounded-full px-2.5 py-0.5 text-[10px] sm:text-[11px] font-extrabold mb-1",
                  isCreso
                    ? "bg-[#CDFF00] text-[#0B0B0D] border border-[#0B0B0D]"
                    : "border-2 border-d2-dark bg-white text-d2-dark"
                )}
              >
                {badgeText}
              </span>
            )}
            <h2
              className={cn(
                "font-display text-base sm:text-xl font-extrabold leading-tight",
                isCreso ? "text-white" : "text-d2-dark"
              )}
            >
              {title}
            </h2>
          </div>
        </div>
        {rightSlot && <div className="shrink-0">{rightSlot}</div>}
      </div>

      <p
        className={cn(
          "mt-2.5 sm:mt-3 text-xs sm:text-base font-bold leading-relaxed",
          isCreso ? "text-white/95" : "text-d2-dark/90"
        )}
      >
        📊 {message}
      </p>
    </div>
  );
}

// ============================================================================
// 6. CORAL HERO HEADER BANNER WITH FLOATING PERIOD & FILTER CARD
// ============================================================================
export type PeriodMode = "month" | "quarter" | "year" | "all";
export type PeriodFilterMode = PeriodMode;

interface CoralPageHeaderProps {
  title: string;
  subtitle: string;
  mascotKind?: "home" | "budget" | "transactions" | "report";
  backHref?: string;
  backLabel?: string;
  monthYear?: string;
  onMonthChange?: (nextMonth: string) => void;
  periodMode?: PeriodMode;
  onPeriodModeChange?: (mode: PeriodMode) => void;
  onExport?: () => void;
  actionButton?: React.ReactNode;
}

export function CoralPageHeader({
  title,
  subtitle,
  mascotKind,
  backHref,
  backLabel,
  monthYear,
  onMonthChange,
  periodMode = "month",
  onPeriodModeChange,
  onExport,
  actionButton,
}: CoralPageHeaderProps) {
  const { language, t } = useLanguage();
  const { isCreso } = useDesignTheme();
  const lightHeader = Boolean(mascotKind && mascotKind !== "home");
  const effectiveBackLabel = backLabel || t.kembali;
  const currentParsed = monthYear ? parseISO(`${monthYear}-01`) : new Date();

  const handlePrevMonth = () => {
    if (!onMonthChange) return;
    onMonthChange(format(subMonths(currentParsed, 1), "yyyy-MM"));
  };

  const handleNextMonth = () => {
    if (!onMonthChange) return;
    onMonthChange(format(addMonths(currentParsed, 1), "yyyy-MM"));
  };

  const periodOptions = [
    { id: "month" as const, label: language === "en" ? "Month" : "Bulan" },
    { id: "quarter" as const, label: language === "en" ? "Quarter" : "Kuartal" },
    { id: "year" as const, label: language === "en" ? "Year" : "Tahun" },
    { id: "all" as const, label: language === "en" ? "All" : "Semua" },
  ];

  return (
    <div
      className={cn(
        "relative overflow-hidden p-4 sm:p-7",
        isCreso
          ? "rounded-3xl border-[1.5px] border-[#0B0B0D] bg-white shadow-[0_8px_28px_rgba(11,11,13,0.06)]"
          : cn(
              "rounded-2xl sm:rounded-3xl border-[2.5px] border-d2-dark shadow-neo-lg",
              lightHeader ? "bg-d2-cream" : "bg-d2-coral"
            )
      )}
    >
      {isCreso && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-[#A97BFF]/25 blur-xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-0 top-0 h-full w-20 bg-[#A97BFF]/15 -skew-x-12 translate-x-6"
          />
        </>
      )}
      {/* Top Row: Back Link / Tagline + Mascot Peeking on Right */}
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1 z-10 min-w-0 flex-1">
          {backHref ? (
            <Link
              href={backHref}
              className={cn(
                "inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold mb-1",
                isCreso
                  ? "text-[#2219E3] hover:underline"
                  : lightHeader
                  ? "text-d2-dark"
                  : "text-white/95 hover:text-white"
              )}
            >
              <ArrowLeft size={15} strokeWidth={2.8} />
              <span>{effectiveBackLabel}</span>
            </Link>
          ) : (
            <span
              className={cn(
                "mb-1 inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-extrabold sm:text-xs",
                isCreso
                  ? "rounded-full border border-[#0B0B0D] bg-[#CDFF00] text-[#0B0B0D]"
                  : "rounded-xl border-2 border-d2-dark bg-d2-butter text-d2-dark shadow-neo-sm"
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/mascots/capy-heart-logo.png?v=4" alt="" aria-hidden="true" className="h-5 w-5 object-contain" />
              <span>
                <span className="text-[#0B0B0D]">Melodi</span>
                <span className={isCreso ? "text-[#2219E3]" : "text-d2-coral"}>
                  {isCreso ? " · Neo" : " · Couple Tracker"}
                </span>
              </span>
            </span>
          )}
          <h1
            className={cn(
              "font-display text-xl sm:text-4xl font-extrabold tracking-tight break-words leading-tight",
              isCreso
                ? "text-[#0B0B0D]"
                : lightHeader
                ? "text-d2-dark"
                : "text-white drop-shadow-sm"
            )}
          >
            {title}
          </h1>
          <p
            className={cn(
              "text-xs sm:text-sm font-semibold max-w-xl",
              isCreso
                ? "text-[#6B7280]"
                : lightHeader
                ? "text-d2-muted"
                : "text-white/90"
            )}
          >
            {subtitle}
          </p>
        </div>

        <div className="shrink-0 -mt-1 -mr-1 relative z-10">
          {mascotKind === "home" ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src="/mascots/capy-couple-boba-new.png" alt="Capy dan Bara" className="h-20 w-20 object-contain sm:h-28 sm:w-28" />
          ) : mascotKind ? <CapyNavIcon kind={mascotKind} className="!h-20 !w-20 sm:!h-28 sm:!w-28" /> : <CapyLaptopIllustration className="w-20 h-16 sm:w-28 sm:h-24" />}
        </div>
      </div>

      {/* Floating White Period & Filter Control Card inside Coral Banner */}
      {monthYear && onMonthChange && (
        <div
          className={cn(
            "mt-4 sm:mt-5 p-2.5 sm:p-4 space-y-2.5 relative z-10",
            isCreso
              ? "rounded-2xl border border-[#0B0B0D]/15 bg-[#F8F9FB]"
              : "rounded-2xl sm:rounded-3xl border-[2.5px] border-d2-dark bg-d2-cream shadow-neo"
          )}
        >
          {/* Period Mode Pills (Bulan | Kuartal | Tahun | Custom/Semua) */}
          {onPeriodModeChange && (
            <div className="grid grid-cols-4 gap-1 sm:gap-1.5 rounded-2xl bg-white/80 p-1 border border-d2-dark/15">
              {periodOptions.map((item) => {
                const active = periodMode === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onPeriodModeChange(item.id)}
                    className={cn(
                      "flex items-center justify-center gap-1 sm:gap-1.5 rounded-xl py-1.5 sm:py-2 px-1 sm:px-2 text-[11px] sm:text-xs font-extrabold transition truncate",
                      active
                        ? "bg-d2-dark text-white shadow-sm"
                        : "text-d2-muted hover:text-d2-dark"
                    )}
                  >
                    <Calendar size={12} className="hidden sm:inline shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Bottom Row: Month Dropdown + Export Button + Settings / Custom Action */}
          <div className="flex items-center justify-between gap-1.5 sm:gap-2">
            {/* Month Picker Pill */}
            <div className="flex flex-1 min-w-0 items-center justify-between rounded-full border-2 border-d2-dark/20 bg-white px-2 sm:px-3 py-1.5 sm:py-2">
              <button
                type="button"
                onClick={handlePrevMonth}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full hover:bg-d2-cream text-d2-dark"
                aria-label="Bulan sebelumnya"
              >
                <ChevronLeft size={16} strokeWidth={2.5} />
              </button>

              <label className="relative flex items-center gap-1 cursor-pointer font-display text-xs sm:text-sm font-extrabold text-d2-dark min-w-0">
                <span className="truncate">{format(currentParsed, "MMMM yyyy")}</span>
                <ChevronDown size={14} className="text-d2-muted shrink-0" />
                <input
                  type="month"
                  value={monthYear}
                  onChange={(e) => {
                    if (e.target.value) onMonthChange(e.target.value);
                  }}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
              </label>

              <button
                type="button"
                onClick={handleNextMonth}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full hover:bg-d2-cream text-d2-dark"
                aria-label="Bulan berikutnya"
              >
                <ChevronRight size={16} strokeWidth={2.5} />
              </button>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {onExport && (
                <button
                  type="button"
                  onClick={onExport}
                  className="inline-flex items-center gap-1.5 rounded-full border-2 border-d2-dark bg-d2-dark px-3 sm:px-4 py-2 sm:py-2.5 text-[11px] sm:text-xs font-extrabold text-white shadow-neo-sm transition hover:-translate-y-0.5 active:translate-y-0"
                >
                  <Download size={13} />
                  <span>{t.export}</span>
                </button>
              )}

              {actionButton}

              <Link
                href="/settings"
                title="Pengaturan"
                className="hidden sm:flex h-10 w-10 items-center justify-center rounded-full border-2 border-d2-dark/25 bg-white text-d2-dark transition hover:border-d2-dark hover:bg-d2-butter"
              >
                <Settings size={17} />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 7. TRANSACTION ITEM CARD
// ============================================================================
export interface TransactionItemCardProps {
  id: string;
  description: string;
  amountFormatted: string;
  type: TransactionType;
  scope?: "shared" | "personal";
  categoryName: string;
  categoryIcon?: string;
  categoryColor?: string;
  occurredOnFormatted: string;
  paidByName: string;
  paidByEmoji?: string;
  createdByName: string;
  reactions?: Record<string, string>;
  onReact?: (emoji: string) => void;
  currentUserId?: string;
  onEdit?: () => void;
  onToggleHidden?: () => void;
  onDelete?: (txId: string) => void;
  isDeleting?: boolean;
  compact?: boolean;
  walletName?: string;
  groupedByDay?: boolean;
}

export function TransactionItemCard({
  id,
  description,
  amountFormatted,
  type,
  scope = "shared",
  categoryName,
  categoryIcon,
  categoryColor,
  occurredOnFormatted,
  paidByName,
  paidByEmoji = "🦫",
  createdByName,
  reactions,
  onReact,
  currentUserId,
  onEdit,
  onToggleHidden,
  onDelete,
  isDeleting = false,
  compact = false,
  walletName,
  groupedByDay = false,
}: TransactionItemCardProps) {
  const { t } = useLanguage();
  const isIncome = type === "income";
  const [isExpanded, setIsExpanded] = React.useState(false);
  const [poppedEmoji, setPoppedEmoji] = React.useState<string | null>(null);

  const handleReactClick = (emoji: string) => {
    if (!onReact) return;
    setPoppedEmoji(emoji);
    onReact(emoji);
    window.setTimeout(() => {
      setPoppedEmoji((prev) => (prev === emoji ? null : prev));
    }, 520);
  };

  const renderReactions = (staggerIn = false) => {
    if (!onReact) return null;
    return (
      <div className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1.5 shadow-[0_6px_20px_rgba(17,24,39,0.09)] border border-black/5">
        <style>{`
          @keyframes reactionSpringPop {
            0% { transform: scale(0.82); }
            42% { transform: scale(1.26) translateY(-2px); }
            72% { transform: scale(0.95) translateY(0); }
            100% { transform: scale(1); }
          }
          @keyframes reactionBurstRing {
            0% { transform: scale(0.5); opacity: 0.9; }
            100% { transform: scale(1.85); opacity: 0; }
          }
          @keyframes reactionFloatUp {
            0% { transform: translate(-50%, 0) scale(0.5); opacity: 1; }
            60% { opacity: 1; }
            100% { transform: translate(-50%, -26px) scale(1.05); opacity: 0; }
          }
          .reaction-spring-pop {
            animation: reactionSpringPop 0.44s cubic-bezier(0.22, 1.45, 0.36, 1) forwards;
          }
          .reaction-burst-ring {
            animation: reactionBurstRing 0.46s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          }
          .reaction-float-up {
            animation: reactionFloatUp 0.52s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          }
          @media (prefers-reduced-motion: reduce) {
            .reaction-spring-pop, .reaction-burst-ring, .reaction-float-up {
              animation: none !important;
            }
          }
        `}</style>
        {(["❤️", "🙌", "💸", "😂", "👍"] as const).map((emoji, idx) => {
          const reactionUsers = Object.entries(reactions || {})
            .filter(([, val]) => val === emoji)
            .map(([uId]) => uId);
          const count = reactionUsers.length;
          const isMyReaction = currentUserId
            ? reactions?.[currentUserId] === emoji
            : false;
          const isPopping = poppedEmoji === emoji;

          return (
            <button
              key={emoji}
              type="button"
              aria-pressed={isMyReaction}
              onClick={() => handleReactClick(emoji)}
              title={`Reaksi ${emoji}`}
              style={
                staggerIn
                  ? {
                      transitionDelay: isExpanded ? `${idx * 28}ms` : "0ms",
                    }
                  : undefined
              }
              className={cn(
                "relative inline-flex items-center justify-center gap-1 rounded-full px-2 py-1 text-sm leading-none transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.84] select-none",
                staggerIn && !isExpanded && "opacity-0 translate-y-1.5 scale-90",
                staggerIn && isExpanded && "opacity-100 translate-y-0 scale-100",
                isMyReaction
                  ? "bg-[#FFF3C4] text-[#1A1A22] font-extrabold shadow-[inset_0_0_0_1px_rgba(246,201,69,0.55)]"
                  : count > 0
                  ? "bg-[#F7F5F2] text-[#1A1A22] font-bold hover:bg-[#EFECE8]"
                  : "bg-transparent text-[#6B7280] hover:bg-black/5",
                isPopping && "reaction-spring-pop"
              )}
            >
              {isPopping && (
                <>
                  <span
                    aria-hidden="true"
                    className="reaction-burst-ring pointer-events-none absolute inset-0 rounded-full border-2 border-[#F6C945]"
                  />
                  <span
                    aria-hidden="true"
                    className="reaction-float-up pointer-events-none absolute left-1/2 -top-1 text-xs"
                  >
                    {emoji}
                  </span>
                </>
              )}
              <span className="text-[16px] leading-none">{emoji}</span>
              {count > 0 && (
                <span className="text-[10px] font-black text-[#1A1A22] tabular-nums">
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  };

  const renderActionButtons = (minimal = false, sizeClass = "h-8 w-8", iconSize = 15) => {
    if (!onEdit && !onToggleHidden && !onDelete) return null;
    if (minimal) {
      return (
        <div className="flex items-center gap-0.5 shrink-0">
          {onToggleHidden && (
            <button
              type="button"
              onClick={onToggleHidden}
              aria-label={scope === "personal" ? "Tampilkan ke pasangan" : "Sembunyikan dari pasangan"}
              title={scope === "personal" ? "Tampilkan ke pasangan" : "Sembunyikan dari pasangan"}
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-full transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-90",
                scope === "personal"
                  ? "bg-[#EDE9FE] text-[#6D28D9]"
                  : "text-[#6B7280] hover:bg-black/5 hover:text-[#1A1A22]"
              )}
            >
              {scope === "personal" ? <Eye size={15} /> : <EyeOff size={15} />}
            </button>
          )}
          {onEdit && (
            <button
              type="button"
              onClick={onEdit}
              aria-label="Edit transaksi"
              title="Edit transaksi"
              className="flex h-8 w-8 items-center justify-center rounded-full text-[#6B7280] hover:bg-black/5 hover:text-[#1A1A22] transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-90"
            >
              <Edit3 size={15} />
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(id)}
              disabled={isDeleting}
              aria-label="Hapus transaksi"
              title="Hapus transaksi"
              className="flex h-8 w-8 items-center justify-center rounded-full text-[#6B7280] hover:bg-rose-50 hover:text-rose-600 transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-90 disabled:opacity-40"
            >
              <Trash2 size={15} />
            </button>
          )}
        </div>
      );
    }

    return (
      <div className="flex items-center gap-1.5 shrink-0">
        {onToggleHidden && (
          <button
            type="button"
            onClick={onToggleHidden}
            aria-label={scope === "personal" ? "Tampilkan ke pasangan" : "Sembunyikan dari pasangan"}
            title={scope === "personal" ? "Tampilkan ke pasangan" : "Sembunyikan dari pasangan"}
            className={cn(
              "flex items-center justify-center rounded-full transition active:scale-90",
              scope === "personal"
                ? "bg-[#EDE9FE] text-[#6D28D9]"
                : "text-[#6B7280] hover:bg-black/5 hover:text-[#1A1A22]",
              sizeClass
            )}
          >
            {scope === "personal" ? <Eye size={iconSize} /> : <EyeOff size={iconSize} />}
          </button>
        )}
        {onEdit && (
          <button
            type="button"
            onClick={onEdit}
            title="Edit transaksi"
            className={cn(
              "flex items-center justify-center rounded-full text-[#6B7280] hover:bg-black/5 hover:text-[#1A1A22] transition active:scale-90",
              sizeClass
            )}
          >
            <Edit3 size={iconSize} />
          </button>
        )}
        {onDelete && (
          <button
            type="button"
            onClick={() => onDelete(id)}
            disabled={isDeleting}
            title="Hapus transaksi"
            className={cn(
              "flex items-center justify-center rounded-full text-[#6B7280] hover:bg-rose-50 hover:text-rose-600 transition active:scale-90 disabled:opacity-40",
              sizeClass
            )}
          >
            <Trash2 size={iconSize} />
          </button>
        )}
      </div>
    );
  };

  const renderMetaRow = () => (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-bold text-d2-muted">
      <span className="whitespace-nowrap">{occurredOnFormatted}</span>
      <span className="text-d2-dark/30">•</span>
      <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-d2-dark bg-d2-butter-light px-2 py-0.5 text-[10px] font-extrabold text-d2-dark">
        {paidByEmoji === "🦫" || !paidByEmoji || paidByEmoji?.startsWith("capy:") ? (
          <CapyMiniIcon variant={getCapyVariantForName(paidByName)} size={13} />
        ) : (
          <span>{paidByEmoji}</span>
        )}
        <span>
          {isIncome ? t.diterimaOleh : t.dibayarOleh} {paidByName}
        </span>
      </span>
      <span className="inline-flex items-center gap-1 whitespace-nowrap text-[10px] sm:text-[11px]">
        <UserCheck size={11} />
        {t.dicatatOleh} {createdByName}
      </span>
    </div>
  );

  const mobileRow = (
    <div className={cn("min-w-0 sm:hidden", !groupedByDay && "border-b border-d2-dark/15 last:border-0")}>
      <button
        type="button"
        aria-expanded={isExpanded}
        onClick={() => setIsExpanded((prev) => !prev)}
        className="grid w-full text-left cursor-pointer grid-cols-[2rem_minmax(0,1fr)_auto_1rem] items-center gap-x-2.5 py-2.5 transition-opacity active:opacity-75"
      >
        <CategoryIcon iconName={categoryIcon} categoryName={categoryName} color={categoryColor} size="sm" />
        <div className="min-w-0">
          <p className="line-clamp-2 font-display text-sm font-bold leading-snug text-d2-dark [overflow-wrap:anywhere]">{description || categoryName}</p>
          <p className="mt-0.5 text-[11px] leading-snug text-d2-muted [overflow-wrap:anywhere]">
            {categoryName} · {paidByName}{!groupedByDay && ` · ${occurredOnFormatted}`}
          </p>
        </div>
        <p className={cn("font-display text-sm font-extrabold tabular-nums whitespace-nowrap", isIncome ? "text-emerald-700" : "text-d2-dark")}>{amountFormatted}</p>
        <ChevronDown
          aria-hidden="true"
          size={16}
          className={cn(
            "mt-0.5 text-d2-muted transition-transform duration-250 ease-[cubic-bezier(0.16,1,0.3,1)]",
            isExpanded && "rotate-180 text-[#1A1A22]"
          )}
        />
      </button>

      {/* Smooth 60fps CSS-Grid Accordion (Impeccable Animate Playbook) */}
      <div
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)]",
          isExpanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        )}
      >
        <div className="overflow-hidden">
          <div className="pb-3 pt-1 pl-10 pr-0.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0 text-[11px] font-semibold text-[#6B7280] leading-snug [overflow-wrap:anywhere]">
                <p>
                  {isIncome ? t.diterimaOleh : t.dibayarOleh} <span className="font-bold text-[#1A1A22]">{paidByName}</span> · {t.dicatatOleh} <span className="font-bold text-[#1A1A22]">{createdByName}</span>
                </p>
                {walletName && (
                  <p className="mt-0.5 text-[10px] font-bold text-[#9CA3AF]">{walletName}</p>
                )}
              </div>
              {renderActionButtons(true)}
            </div>

            <div className="pt-0.5">{renderReactions(true)}</div>
          </div>
        </div>
      </div>
    </div>
  );

  const desktopCard = compact ? (
      <div className="flex flex-col gap-2.5 rounded-2xl border-[2.5px] border-d2-dark bg-white p-3.5 shadow-neo-sm transition hover:-translate-y-0.5 min-w-0">
        {/* Top Row: Icon + Title/Badges + Actions */}
        <div className="flex items-start justify-between gap-2.5 min-w-0">
          <div className="flex items-start gap-2.5 min-w-0 flex-1">
            <CategoryIcon
              iconName={categoryIcon}
              categoryName={categoryName}
              color={categoryColor}
              size="md"
            />
            <div className="min-w-0 flex-1">
              <p className="font-display text-sm font-extrabold text-d2-dark break-words leading-snug">
                {description}
              </p>
              <div className="flex flex-wrap items-center gap-1.5 mt-1">
                <span className="rounded-full border-[1.5px] border-d2-dark bg-d2-cream px-2 py-0.5 text-[10px] font-extrabold text-d2-dark whitespace-nowrap">
                  {categoryName}
                </span>
                {walletName && (
                  <span className="rounded-full border border-d2-dark bg-white px-2 py-0.5 text-[9px] font-black text-d2-dark whitespace-nowrap">
                    💳 {walletName}
                  </span>
                )}
              </div>
            </div>
          </div>

          {renderActionButtons(false, "h-8 w-8", 14)}
        </div>

        {/* Middle Row: Full-width Date & Attribution */}
        {renderMetaRow()}

        {/* Bottom Row: Reactions on Left + Amount on Right */}
        <div className="flex flex-wrap items-center justify-between gap-1.5 pt-2 border-t border-d2-dark/10">
          <div className="min-w-0">{renderReactions()}</div>
          <span
            className={cn(
              "ml-auto font-display text-xs sm:text-sm font-extrabold px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-xl border-2 border-d2-dark tabular-nums whitespace-nowrap shrink-0",
              isIncome
                ? "bg-d2-mint text-d2-dark"
                : "bg-d2-coral-light text-d2-dark"
            )}
          >
            {amountFormatted}
          </span>
        </div>
      </div>
    ) : (
    <div className={cn(
      "flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 min-w-0",
      groupedByDay ? "py-3" : "rounded-2xl border-[2.5px] border-d2-dark bg-white p-3.5 sm:p-4 shadow-neo-sm transition hover:-translate-y-0.5"
    )}>
      <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
        <CategoryIcon
          iconName={categoryIcon}
          categoryName={categoryName}
          color={categoryColor}
          size="md"
        />

        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <p className="font-display text-sm sm:text-base font-extrabold text-d2-dark break-words leading-snug">
              {description}
            </p>
            <span className="rounded-full border-2 border-d2-dark bg-d2-cream px-2 py-0.5 text-[10px] sm:text-[11px] font-extrabold text-d2-dark shrink-0">
              {categoryName}
            </span>
            {walletName && (
              <span className="rounded-full border border-d2-dark bg-white px-2 py-0.5 text-[9px] sm:text-[10px] font-black text-d2-dark shrink-0">
                💳 {walletName}
              </span>
            )}
          </div>

          {renderMetaRow()}

          {onReact && <div className="pt-0.5">{renderReactions()}</div>}
        </div>
      </div>

      <div className="flex items-center justify-between sm:justify-end gap-2.5 pt-2 sm:pt-0 border-t sm:border-t-0 border-d2-dark/15 shrink-0">
        <span
          className={cn(
            "font-display text-sm sm:text-lg font-extrabold px-2.5 sm:px-3 py-1 rounded-xl border-2 border-d2-dark whitespace-nowrap",
            isIncome
              ? "bg-d2-mint text-d2-dark"
              : "bg-d2-coral-light text-d2-dark"
          )}
        >
          {amountFormatted}
        </span>

        {renderActionButtons()}
      </div>
    </div>
  );
  return <>{mobileRow}<div className="hidden min-w-0 sm:block">{desktopCard}</div></>;
}

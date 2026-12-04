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
  CapyMoodSticker,
  CoupleCapyLoveIllustration,
  getCapyVariantForName,
} from "@/components/ui/BrandLogo";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { TransactionType } from "@/types/database";
import { formatIDR } from "@/utils/currency";
import { cn } from "@/utils/cn";
import { useLanguage } from "@/hooks/useLanguage";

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

export function NeoCard({
  variant = "white",
  shadowSize = "md",
  className,
  children,
  ...props
}: NeoCardProps) {
  const shadowClass =
    shadowSize === "sm"
      ? "shadow-neo-sm"
      : shadowSize === "lg"
      ? "shadow-neo-lg"
      : "shadow-neo";

  return (
    <div
      className={cn(
        "rounded-2xl sm:rounded-3xl border-[2.5px] border-d2-dark p-4 sm:p-6 min-w-0",
        CARD_VARIANT_STYLES[variant],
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

export function NeoButton({
  variant = "black",
  size = "md",
  className,
  children,
  ...props
}: NeoButtonProps) {
  const sizeClass =
    size === "sm"
      ? "px-3.5 py-2 text-xs rounded-2xl"
      : size === "lg"
      ? "px-6 py-4 text-base rounded-2xl"
      : "px-5 py-3 text-sm rounded-2xl";

  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 border-[2.5px] border-d2-dark font-display font-extrabold shadow-neo-sm transition-transform duration-75 ease-out hover:-translate-y-0.5 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:opacity-50",
        BUTTON_VARIANT_STYLES[variant],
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
  return (
    <div
      className={cn(
        "grid rounded-full border-[2.5px] border-d2-dark bg-white p-1 shadow-neo-sm overflow-hidden",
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
              isActive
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
  ownerLabel?: string;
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
  ownerLabel = "Total Berdua",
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
  const effectiveIncomeLabel = incomeLabel || t.pemasukan;
  const effectiveExpenseLabel = expenseLabel || t.pengeluaran;
  const effectiveNetLabel = netLabel || "Sisa Saldo";
  // Default to clean "combined" view
  const [kpiMode, setKpiMode] = React.useState<string>("combined");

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

  const selectedPartner = uniquePartnerSplits.find((p) => p.userId === kpiMode);

  return (
    <div className="space-y-3">
      {uniquePartnerSplits.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-black uppercase tracking-wider text-d2-dark">
              Tampilan Ringkasan:
            </span>
            <span className="text-xs font-bold text-d2-muted">
              {kpiMode === "combined"
                ? "(Transaksi bersama)"
                : `(Khusus Porsi ${selectedPartner?.name.split(" ")[0]})`}
            </span>
          </div>

          {/* Clean 3-Tab Selector: Gabungan Berdua, Partner A, Partner B */}
          <div className="inline-flex items-center gap-1 rounded-2xl border-2 border-d2-dark bg-[#FFFDF7] p-1 shadow-neo-sm w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setKpiMode("combined")}
              className={cn(
                "flex-1 sm:flex-none rounded-xl px-3 py-1.5 text-xs font-black transition text-center",
                kpiMode === "combined"
                  ? "bg-d2-dark text-white shadow-neo-sm"
                  : "text-d2-muted hover:text-d2-dark hover:bg-d2-cream"
              )}
            >
              👥 Gabungan Berdua
            </button>
            {uniquePartnerSplits.map((p) => {
              const isSelected = kpiMode === p.userId;
              return (
                <button
                  key={`tab-${p.userId}`}
                  type="button"
                  onClick={() => setKpiMode(p.userId)}
                  className={cn(
                    "flex-1 sm:flex-none rounded-xl px-3 py-1.5 text-xs font-black transition text-center",
                    isSelected
                      ? "bg-d2-butter border border-d2-dark text-d2-dark shadow-neo-sm"
                      : "text-d2-muted hover:text-d2-dark hover:bg-d2-cream"
                  )}
                >
                  {p.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 3 KPI CARDS */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-4">
        {/* Card 1: Pemasukan (Mint Green) */}
        <div className="rounded-2xl sm:rounded-3xl border-[2.5px] border-d2-dark bg-d2-mint p-3 sm:p-5 shadow-neo flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-[10px] sm:text-sm font-black text-d2-dark uppercase tracking-wider">
                {effectiveIncomeLabel}
              </p>
              <span className="rounded-full border border-d2-dark bg-white/90 px-2 py-0.5 text-[10px] font-black text-d2-dark">
                {selectedPartner ? selectedPartner.name.split(" ")[0] : ownerLabel}
              </span>
            </div>

            <p className="mt-2 font-display text-base sm:text-2xl font-black text-d2-dark break-words leading-tight">
              {selectedPartner ? selectedPartner.incomeFormatted : displayIncome}
            </p>
          </div>

          {/* Partner Breakdown Underneath (Only in Combined view) */}
          {kpiMode === "combined" && uniquePartnerSplits.length > 0 && (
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
              <span className="rounded-full border border-d2-dark bg-white/90 px-2 py-0.5 text-[10px] font-black text-d2-dark">
                {selectedPartner ? selectedPartner.name.split(" ")[0] : ownerLabel}
              </span>
            </div>

            <p className="mt-2 font-display text-base sm:text-2xl font-black text-d2-dark break-words leading-tight">
              {selectedPartner ? selectedPartner.expenseFormatted : displayExpense}
            </p>
          </div>

          {/* Partner Breakdown Underneath (Only in Combined view) */}
          {kpiMode === "combined" && uniquePartnerSplits.length > 0 && (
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
              <span className="rounded-full border border-d2-dark bg-white/90 px-2 py-0.5 text-[10px] font-black text-d2-dark">
                {selectedPartner ? selectedPartner.name.split(" ")[0] : ownerLabel}
              </span>
            </div>

            <p className="mt-2 font-display text-lg sm:text-2xl font-black text-d2-dark break-words leading-tight">
              {selectedPartner ? selectedPartner.netFormatted : displayNet}
            </p>
          </div>

          {/* Partner Breakdown Underneath (Only in Combined view) */}
          {kpiMode === "combined" && uniquePartnerSplits.length > 0 && (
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
        💡 Sisa Saldo Kas = Pemasukan dikurangi Pengeluaran periode ini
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
  mascotPose = "couple",
  rightSlot,
}: CapyAiSummaryCardProps) {
  return (
    <div className="rounded-2xl sm:rounded-3xl border-[2.5px] border-d2-dark bg-d2-lavender p-4 sm:p-6 shadow-neo">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {mascotPose === "couple" ? (
            <CoupleCapyLoveIllustration className="w-20 h-14 sm:w-28 sm:h-20 shrink-0" />
          ) : (
            <CapyMoodSticker
              pose={mascotPose}
              className="w-14 h-14 sm:w-20 sm:h-20 shrink-0"
            />
          )}
          <div className="min-w-0">
            {badgeText && (
              <span className="inline-block rounded-full border-2 border-d2-dark bg-white px-2.5 py-0.5 text-[10px] sm:text-[11px] font-extrabold text-d2-dark mb-1">
                {badgeText}
              </span>
            )}
            <h2 className="font-display text-base sm:text-xl font-extrabold text-d2-dark leading-tight">
              {title}
            </h2>
          </div>
        </div>
        {rightSlot && <div className="shrink-0">{rightSlot}</div>}
      </div>

      <p className="mt-2.5 sm:mt-3 text-xs sm:text-base font-bold text-d2-dark/90 leading-relaxed">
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
    <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border-[2.5px] border-d2-dark bg-d2-coral p-4 sm:p-7 shadow-neo-lg">
      {/* Top Row: Back Link / Tagline + Mascot Peeking on Right */}
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1 z-10 min-w-0 flex-1">
          {backHref ? (
            <Link
              href={backHref}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-white/95 hover:text-white mb-1"
            >
              <ArrowLeft size={15} strokeWidth={2.8} />
              <span>{effectiveBackLabel}</span>
            </Link>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-d2-dark bg-d2-butter px-2.5 py-0.5 text-[11px] sm:text-xs font-extrabold text-d2-dark mb-1 shadow-neo-sm">
              <CapyMiniIcon variant="cool" size={16} />
              <span>Melodi Couple Tracker</span>
            </span>
          )}
          <h1 className="font-display text-xl sm:text-4xl font-extrabold text-white tracking-tight drop-shadow-sm break-words leading-tight">
            {title}
          </h1>
          <p className="text-xs sm:text-sm font-semibold text-white/90 max-w-xl">
            {subtitle}
          </p>
        </div>

        <div className="shrink-0 -mt-1 -mr-1">
          <CapyLaptopIllustration className="w-20 h-16 sm:w-28 sm:h-24" />
        </div>
      </div>

      {/* Floating White Period & Filter Control Card inside Coral Banner */}
      {monthYear && onMonthChange && (
        <div className="mt-4 sm:mt-5 rounded-2xl sm:rounded-3xl border-[2.5px] border-d2-dark bg-d2-cream p-2.5 sm:p-4 shadow-neo space-y-2.5">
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
  const { language, t } = useLanguage();
  const isIncome = type === "income";

  const renderReactions = () => {
    if (!onReact) return null;
    return (
      <div className="flex flex-wrap items-center gap-1">
        {(["❤️", "🦫", "💸", "😂", "👍"] as const).map((emoji) => {
          const reactionUsers = Object.entries(reactions || {})
            .filter(([, val]) => val === emoji)
            .map(([uId]) => uId);
          const count = reactionUsers.length;
          const isMyReaction = currentUserId
            ? reactions?.[currentUserId] === emoji
            : false;

          return (
            <button
              key={emoji}
              type="button"
              aria-pressed={isMyReaction}
              onClick={() => onReact(emoji)}
              title={`Reaksi ${emoji}`}
              className={cn(
                "inline-flex min-h-10 min-w-10 justify-center sm:min-h-0 sm:min-w-0 items-center gap-0.5 sm:gap-1 rounded-full px-1.5 sm:px-2 py-0.5 text-[10px] sm:text-[11px] font-black transition-transform duration-75 active:scale-90",
                isMyReaction
                  ? "border-2 border-d2-dark bg-d2-butter shadow-neo-sm scale-105"
                  : count > 0
                  ? "border border-d2-dark bg-white shadow-neo-sm"
                  : "border border-d2-dark/20 bg-d2-cream/70 text-d2-muted hover:border-d2-dark hover:text-d2-dark"
              )}
            >
              <span>{emoji}</span>
              {count > 0 && (
                <span className="text-[10px] font-black text-d2-dark">
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  };

  const renderActionButtons = (sizeClass = "h-9 w-9", iconSize = 15) => {
    if (!onEdit && !onToggleHidden && !onDelete) return null;
    return (
      <div className="flex items-center gap-1.5 shrink-0">
        {onToggleHidden && (
          <button
            type="button"
            onClick={onToggleHidden}
            aria-label={scope === "personal" ? "Tampilkan ke pasangan" : "Sembunyikan dari pasangan"}
            title={scope === "personal" ? "Tampilkan ke pasangan" : "Sembunyikan dari pasangan"}
            className={cn(
              "flex items-center justify-center rounded-xl border-2 border-d2-dark text-d2-dark shadow-neo-sm transition-transform duration-75 hover:-translate-y-0.5 active:translate-y-[1px] active:scale-95 active:shadow-none",
              scope === "personal" ? "bg-d2-lavender" : "bg-white",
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
              "flex items-center justify-center rounded-xl border-2 border-d2-dark bg-d2-butter text-d2-dark shadow-neo-sm transition-transform duration-75 hover:-translate-y-0.5 active:translate-y-[1px] active:scale-95 active:shadow-none",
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
              "flex items-center justify-center rounded-xl border-2 border-d2-dark bg-d2-coral-card text-d2-dark shadow-neo-sm transition-transform duration-75 hover:-translate-y-0.5 active:translate-y-[1px] active:scale-95 active:shadow-none disabled:opacity-50",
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
    <details className={cn("group min-w-0 sm:hidden", !groupedByDay && "border-b border-d2-dark/15 last:border-0")}>
      <summary className="grid cursor-pointer list-none grid-cols-[2rem_minmax(0,1fr)_1rem] items-start gap-x-3 py-3.5 [&::-webkit-details-marker]:hidden">
        <CategoryIcon iconName={categoryIcon} color={categoryColor} size="sm" />
        <div className="min-w-0">
          <p className="font-display text-sm font-bold leading-snug text-d2-dark [overflow-wrap:anywhere]">{description || categoryName}</p>
          <p className={cn("mt-0.5 font-display text-base font-extrabold tabular-nums [overflow-wrap:anywhere]", isIncome ? "text-emerald-700" : "text-d2-dark")}>{amountFormatted}</p>
          <p className="mt-1 text-xs leading-relaxed text-d2-muted [overflow-wrap:anywhere]">
            {categoryName} · {paidByName}{!groupedByDay && ` · ${occurredOnFormatted}`}
            {scope === "personal" && (language === "en" ? " · Private" : " · Pribadi")}
          </p>
        </div>
        <ChevronDown aria-hidden="true" size={16} className="mt-1 text-d2-muted group-open:rotate-180" />
      </summary>
      <div className="mb-3 space-y-2 rounded-xl bg-d2-cream px-3 py-2 text-xs leading-relaxed text-d2-dark [overflow-wrap:anywhere]">
        <p>{isIncome ? t.diterimaOleh : t.dibayarOleh} {paidByName} · {t.dicatatOleh} {createdByName}</p>
        <p>{scope === "personal" ? (language === "en" ? "Private" : "Pribadi") : (language === "en" ? "Shared" : "Bersama")}{walletName && ` · ${walletName}`}</p>
        {renderReactions()}
        {renderActionButtons("h-11 w-11")}
      </div>
    </details>
  );

  const desktopCard = compact ? (
      <div className="flex flex-col gap-2.5 rounded-2xl border-[2.5px] border-d2-dark bg-white p-3.5 shadow-neo-sm transition hover:-translate-y-0.5 min-w-0">
        {/* Top Row: Icon + Title/Badges + Actions */}
        <div className="flex items-start justify-between gap-2.5 min-w-0">
          <div className="flex items-start gap-2.5 min-w-0 flex-1">
            <CategoryIcon
              iconName={categoryIcon}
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
                <span
                  className={cn(
                    "rounded-full border border-d2-dark px-2 py-0.5 text-[9px] font-black whitespace-nowrap",
                    scope === "personal"
                      ? "bg-d2-lavender text-d2-dark"
                      : "bg-d2-mint text-d2-dark"
                  )}
                >
                  {scope === "personal" ? "🔒 Pribadi" : "👥 Bersama"}
                </span>
                {walletName && (
                  <span className="rounded-full border border-d2-dark bg-white px-2 py-0.5 text-[9px] font-black text-d2-dark whitespace-nowrap">
                    💳 {walletName}
                  </span>
                )}
              </div>
            </div>
          </div>

          {renderActionButtons("h-8 w-8", 14)}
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
            <span
              className={cn(
                "rounded-full border border-d2-dark px-2 py-0.5 text-[9px] sm:text-[10px] font-black shrink-0",
                scope === "personal"
                  ? "bg-d2-lavender text-d2-dark"
                  : "bg-d2-mint text-d2-dark"
              )}
            >
              {scope === "personal" ? "🔒 Pribadi" : "👥 Bersama"}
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

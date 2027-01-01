"use client";

import React, { useEffect, useMemo } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { Plus } from "lucide-react";
import { PartnerAvatar } from "@/components/ui/BrandLogo";
import { Profile, Transaction } from "@/types/database";
import { cn } from "@/utils/cn";

declare global {
  interface Window {
    MelodiAndroid?: {
      updateTodayWidget: (
        amountFormatted: string,
        subtitle: string,
        badge: string
      ) => void;
      updateWidgetFull?: (
        amountFormatted: string,
        subtitle: string,
        badge: string,
        monthExpense: string,
        monthNet: string
      ) => void;
    };
  }
}

interface TodayExpenseMiniWidgetProps {
  profile?: Profile | null;
  transactions: Transaction[];
  safeDailySpend: number;
  monthExpenseFormatted?: string;
  monthNetFormatted?: string;
  maskIDR: (val: number) => string;
  language?: "id" | "en";
}

export function TodayExpenseMiniWidget({
  profile,
  transactions,
  safeDailySpend,
  monthExpenseFormatted = "Rp0",
  monthNetFormatted = "Rp0",
  maskIDR,
  language = "id",
}: TodayExpenseMiniWidgetProps) {
  const todayStr = format(new Date(), "yyyy-MM-dd");
  const todayLabel = format(new Date(), "dd MMM yyyy");

  const { todayExpense, todayCount } = useMemo(() => {
    let total = 0;
    let count = 0;
    for (const tx of transactions) {
      if (tx.type === "expense" && tx.occurred_on?.startsWith(todayStr)) {
        total += Math.round(Number(tx.amount) || 0);
        count += 1;
      }
    }
    return { todayExpense: total, todayCount: count };
  }, [transactions, todayStr]);

  const isAlertDaily = todayExpense >= 500_000;
  const isWarnDaily = todayExpense >= 350_000 && todayExpense < 500_000;
  const isOverDaily =
    isAlertDaily || (safeDailySpend > 0 && todayExpense > safeDailySpend);
  const dailyPct =
    safeDailySpend > 0
      ? Math.min(100, Math.round((todayExpense / safeDailySpend) * 100))
      : 0;

  const mood = useMemo(() => {
    if (todayExpense === 0) {
      return {
        img: "/mascots/capy-couple-boba-new.png",
        bg: "bg-d2-tosca-light",
        badgeBg: "bg-d2-tosca",
        text:
          language === "en"
            ? "No spending yet today!"
            : "Belum jajan hari ini, hemat!",
        widgetText: "Belum jajan hari ini, hemat!",
      };
    }
    if (isAlertDaily) {
      return {
        img: "/mascots/capy-couple-boba-new.png",
        bg: "bg-d2-coral-light",
        badgeBg: "bg-d2-coral-card",
        text:
          language === "en"
            ? "Over daily limit! Slow down"
            : "Melewati batas harian!",
        widgetText: "Melewati batas harian!",
      };
    }
    if (isWarnDaily) {
      return {
        img: "/mascots/capy-couple-boba-new.png",
        bg: "bg-d2-butter-light",
        badgeBg: "bg-d2-butter-warm",
        text:
          language === "en"
            ? "Spending is getting high, slow down!"
            : "Mulai agak boros, rem ya!",
        widgetText: "Mulai agak boros, rem ya!",
      };
    }
    return {
      img: "/mascots/capy-couple-boba-new.png",
      bg: "bg-d2-butter-light",
      badgeBg: "bg-d2-butter",
      text:
        language === "en"
          ? "Today's spending is on track"
          : "Masih aman terkendali",
      widgetText: "Masih aman terkendali",
    };
  }, [todayExpense, isAlertDaily, isWarnDaily, language]);

  useEffect(() => {
    if (typeof window !== "undefined" && window.MelodiAndroid) {
      try {
        const badge = `MELODI • ${format(new Date(), "dd MMM").toUpperCase()}`;
        const subtitle =
          todayCount > 0
            ? `${todayCount} transaksi • ${mood.widgetText}`
            : mood.widgetText;
        if (window.MelodiAndroid.updateWidgetFull) {
          window.MelodiAndroid.updateWidgetFull(
            maskIDR(todayExpense),
            subtitle,
            badge,
            monthExpenseFormatted,
            monthNetFormatted
          );
        } else if (window.MelodiAndroid.updateTodayWidget) {
          window.MelodiAndroid.updateTodayWidget(
            maskIDR(todayExpense),
            subtitle,
            badge
          );
        }
      } catch {
        // Ignore bridge errors
      }
    }
  }, [
    todayExpense,
    todayCount,
    mood.widgetText,
    maskIDR,
    monthExpenseFormatted,
    monthNetFormatted,
  ]);

  return (
    <div
      className="rounded-3xl border-[2.5px] border-d2-dark bg-white p-4 shadow-neo-sm flex items-center justify-between gap-3 transition sm:p-5"
    >
      <div className="flex items-center gap-3 min-w-0 flex-1">
        {profile ? (
          <PartnerAvatar
            profile={profile}
            size="lg"
            className="!h-14 !w-14 sm:!h-16 sm:!w-16 shrink-0"
          />
        ) : (
          <div className="relative h-14 w-14 sm:h-16 sm:w-16 rounded-full border-2 border-d2-dark bg-d2-butter-light flex items-center justify-center shrink-0 overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/mascots/capy-boba-sip.png"
              alt="Capy Pengeluaran Hari Ini"
              draggable={false}
              className="h-12 w-12 object-contain select-none"
            />
          </div>
        )}

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={cn(
                "rounded-full border border-d2-dark px-2 py-0.5 text-[10px] font-black uppercase text-d2-dark whitespace-nowrap",
                mood.badgeBg
              )}
            >
              {language === "en" ? "Today's Spend" : "Jajan Hari Ini"} •{" "}
              {todayLabel}
            </span>
            <span className="text-[10px] font-extrabold text-d2-muted whitespace-nowrap">
              {todayCount} {language === "en" ? "tx" : "transaksi"}
            </span>
          </div>

          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <p className="font-display text-lg sm:text-2xl font-black text-d2-dark tabular-nums leading-none">
              {maskIDR(todayExpense)}
            </p>
            {safeDailySpend > 0 && (
              <span className="text-[11px] font-bold text-d2-muted tabular-nums">
                / {maskIDR(safeDailySpend)}
              </span>
            )}
          </div>

          <p className="text-[11px] font-extrabold text-d2-dark/80 truncate">
            {mood.text}
          </p>

          {safeDailySpend > 0 && (
            <div className="h-2 w-full max-w-xs rounded-full border border-d2-dark bg-white overflow-hidden">
              <div
                style={{ width: `${dailyPct}%` }}
                className={cn(
                  "h-full transition-all duration-300",
                  isOverDaily
                    ? "bg-d2-coral"
                    : dailyPct >= 80
                    ? "bg-d2-butter-warm"
                    : "bg-d2-tosca"
                )}
              />
            </div>
          )}
        </div>
      </div>

      <Link
        href="/transactions/new"
        className="inline-flex items-center justify-center gap-1 rounded-2xl border-2 border-d2-dark bg-d2-dark px-3 py-2.5 text-xs font-black text-white shadow-neo-sm transition-transform duration-75 active:scale-95 shrink-0 whitespace-nowrap"
      >
        <Plus size={14} strokeWidth={2.8} />
        <span className="hidden sm:inline">
          {language === "en" ? "Log" : "Catat"}
        </span>
      </Link>
    </div>
  );
}

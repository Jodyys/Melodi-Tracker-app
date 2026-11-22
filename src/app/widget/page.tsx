"use client";

import React, { useEffect, useMemo } from "react";
import Link from "next/link";
import { format, getDaysInMonth } from "date-fns";
import { Plus, RefreshCw } from "lucide-react";
import { useCoupleWorkspace } from "@/hooks/useCoupleWorkspace";
import { filterTransactionsByMonth } from "@/utils/analytics";
import { formatIDR } from "@/utils/currency";
import { cn } from "@/utils/cn";

export default function MelodiHomeWidgetPage() {
  const {
    profile,
    couple,
    transactions,
    budgets,
    isLoading,
    isRefreshing,
    refreshAll,
  } = useCoupleWorkspace();

  // Auto-refresh every 5 minutes when visible so home screen widget stays fresh
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (!document.hidden) {
        void refreshAll();
      }
    }, 5 * 60 * 1000);
    return () => window.clearInterval(timer);
  }, [refreshAll]);

  const now = new Date();
  const todayStr = format(now, "yyyy-MM-dd");
  const currentMonth = format(now, "yyyy-MM");
  const todayShort = format(now, "dd MMM");

  const { todayExpense, todayCount, safeDailySpend } = useMemo(() => {
    let total = 0;
    let count = 0;
    for (const tx of transactions) {
      if (tx.type === "expense" && tx.occurred_on?.startsWith(todayStr)) {
        total += Math.round(Number(tx.amount) || 0);
        count += 1;
      }
    }

    const overallBudget =
      budgets.find(
        (b) => b.month_year === currentMonth && b.category_id === null
      ) ?? null;

    const monthTxs = filterTransactionsByMonth(transactions, currentMonth);
    const monthExpense = monthTxs
      .filter((t) => t.type === "expense")
      .reduce((acc, t) => acc + Math.round(Number(t.amount) || 0), 0);

    const daysInMonth = getDaysInMonth(now);
    const daysLeft = Math.max(1, daysInMonth - now.getDate() + 1);
    const dailyLimit =
      overallBudget && overallBudget.amount_limit > monthExpense
        ? Math.round((overallBudget.amount_limit - monthExpense) / daysLeft)
        : 0;

    return {
      todayExpense: total,
      todayCount: count,
      safeDailySpend: dailyLimit,
    };
  }, [transactions, budgets, todayStr, currentMonth, now]);

  const isOverDaily = safeDailySpend > 0 && todayExpense > safeDailySpend;
  const dailyPct =
    safeDailySpend > 0
      ? Math.min(100, Math.round((todayExpense / safeDailySpend) * 100))
      : 0;

  const mood = useMemo(() => {
    if (todayExpense === 0) {
      return {
        img: "/mascots/capy-float-relax.png",
        bg: "bg-d2-mint-light",
        pillBg: "bg-d2-mint",
        label: "Belum jajan 🛟",
      };
    }
    if (isOverDaily) {
      return {
        img: "/mascots/capy-frog-rain.png",
        bg: "bg-d2-coral-light",
        pillBg: "bg-d2-coral-card",
        label: "Lewat batas 🌧️",
      };
    }
    return {
      img: "/mascots/capy-boba-love.png",
      bg: "bg-d2-butter-light",
      pillBg: "bg-d2-butter",
      label: "Masih aman 🧋",
    };
  }, [todayExpense, isOverDaily]);

  return (
    <div className="min-h-screen w-full bg-d2-cream flex items-center justify-center p-2.5 select-none">
      <div
        className={cn(
          "w-full max-w-[260px] aspect-square rounded-3xl border-[3px] border-d2-dark p-3.5 shadow-neo flex flex-col justify-between",
          mood.bg
        )}
      >
        {/* Top bar: Brand + Refresh */}
        <div className="flex items-center justify-between gap-1.5">
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full border-2 border-d2-dark px-2 py-0.5 text-[10px] font-black uppercase text-d2-dark",
              mood.pillBg
            )}
          >
            <span>Melodi</span>
            <span>•</span>
            <span>{todayShort}</span>
          </span>
          <button
            type="button"
            onClick={() => void refreshAll()}
            aria-label="Refresh widget"
            className="flex h-7 w-7 items-center justify-center rounded-xl border-2 border-d2-dark bg-white text-d2-dark shadow-neo-sm active:scale-90 transition-transform duration-75"
          >
            <RefreshCw
              size={12}
              className={isRefreshing ? "animate-spin" : ""}
            />
          </button>
        </div>

        {/* Center content */}
        {isLoading ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-2 text-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/mascots/capy-hold-love.png"
              alt="Memuat Melodi"
              className="h-16 w-16 object-contain animate-capy-bounce"
            />
            <p className="font-display text-xs font-black text-d2-dark">
              Memuat jajan hari ini...
            </p>
          </div>
        ) : !profile ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-2.5 text-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/mascots/capy-hold-love.png"
              alt="Masuk Melodi"
              className="h-16 w-16 object-contain"
            />
            <p className="text-[11px] font-extrabold text-d2-dark leading-tight">
              Masuk dulu untuk tampilkan jajan hari ini
            </p>
            <Link
              href="/login?redirect=/widget"
              className="rounded-xl border-2 border-d2-dark bg-d2-dark px-3.5 py-1.5 text-xs font-black text-white shadow-neo-sm"
            >
              Masuk Melodi
            </Link>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center gap-1 my-1">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={mood.img}
              alt="Capy Mood"
              draggable={false}
              className="h-16 w-16 object-contain animate-capy-bounce"
            />
            <p className="text-[10px] font-black uppercase tracking-wider text-d2-muted">
              Jajan Hari Ini {couple ? `• ${todayCount} tx` : ""}
            </p>
            <p className="font-display text-xl font-black text-d2-dark tabular-nums leading-tight">
              {formatIDR(todayExpense)}
            </p>
            <p className="text-[11px] font-extrabold text-d2-dark/80">
              {mood.label}
            </p>
            {safeDailySpend > 0 && (
              <div className="w-full mt-1 space-y-0.5">
                <div className="h-2 w-full rounded-full border border-d2-dark bg-white overflow-hidden">
                  <div
                    style={{ width: `${dailyPct}%` }}
                    className={cn(
                      "h-full",
                      isOverDaily
                        ? "bg-d2-coral"
                        : dailyPct >= 80
                        ? "bg-d2-butter-warm"
                        : "bg-d2-mint"
                    )}
                  />
                </div>
                <p className="text-[9px] font-bold text-d2-muted tabular-nums">
                  Batas: {formatIDR(safeDailySpend)}/hari
                </p>
              </div>
            )}
          </div>
        )}

        {/* Bottom quick actions */}
        {profile && (
          <div className="grid grid-cols-2 gap-1.5">
            <Link
              href="/dashboard"
              className="flex items-center justify-center rounded-xl border-2 border-d2-dark bg-white py-1.5 text-[11px] font-black text-d2-dark shadow-neo-sm active:scale-95 transition-transform duration-75"
            >
              Dashboard
            </Link>
            <Link
              href="/transactions/new"
              className="flex items-center justify-center gap-1 rounded-xl border-2 border-d2-dark bg-d2-dark py-1.5 text-[11px] font-black text-white shadow-neo-sm active:scale-95 transition-transform duration-75"
            >
              <Plus size={12} strokeWidth={3} />
              <span>Catat</span>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

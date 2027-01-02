"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { subDays, isBefore, parseISO, startOfDay } from "date-fns";
import { ArrowDownRight, ArrowUpRight, Flame, Sparkles, Trophy } from "lucide-react";
import { CoupleMember, Transaction } from "@/types/database";
import { cn } from "@/utils/cn";

interface JoySmartInsightCardProps {
  transactions: Transaction[];
  members: CoupleMember[];
  maskIDR: (amount: number) => string;
  language: "id" | "en";
}

export function JoySmartInsightCard({
  transactions,
  members,
  maskIDR,
  language,
}: JoySmartInsightCardProps) {
  const insight = useMemo(() => {
    const today = startOfDay(new Date());
    const sevenDaysAgo = subDays(today, 7);
    const fourteenDaysAgo = subDays(today, 14);

    let thisWeekExpense = 0;
    let prevWeekExpense = 0;
    const catTotals = new Map<string, number>();
    const loggerCounts = new Map<string, number>();

    for (const tx of transactions) {
      if (!tx.occurred_on) continue;
      const d = startOfDay(parseISO(tx.occurred_on));
      const inThisWeek = !isBefore(d, sevenDaysAgo);
      const inPrevWeek = !isBefore(d, fourteenDaysAgo) && isBefore(d, sevenDaysAgo);

      if (inThisWeek) {
        const creator = tx.created_by || tx.paid_by;
        if (creator) {
          loggerCounts.set(creator, (loggerCounts.get(creator) || 0) + 1);
        }
        if (tx.type === "expense") {
          thisWeekExpense += tx.amount;
          const catName = tx.category?.name || "Lainnya";
          catTotals.set(catName, (catTotals.get(catName) || 0) + tx.amount);
        }
      } else if (inPrevWeek && tx.type === "expense") {
        prevWeekExpense += tx.amount;
      }
    }

    let pctDiff = 0;
    let isSaving = true;
    if (prevWeekExpense > 0) {
      pctDiff = Math.round(((thisWeekExpense - prevWeekExpense) / prevWeekExpense) * 100);
      isSaving = pctDiff <= 0;
    } else if (thisWeekExpense > 0) {
      pctDiff = 100;
      isSaving = false;
    }

    let topCategory = "-";
    let topCategoryAmount = 0;
    catTotals.forEach((amt, name) => {
      if (amt > topCategoryAmount) {
        topCategoryAmount = amt;
        topCategory = name;
      }
    });

    let topLoggerName = "-";
    let topLoggerCount = 0;
    loggerCounts.forEach((cnt, uid) => {
      if (cnt > topLoggerCount) {
        topLoggerCount = cnt;
        const m = members.find((mem) => mem.user_id === uid);
        topLoggerName = m?.profile?.full_name?.split(" ")[0] || "Kamu";
      }
    });

    return {
      thisWeekExpense,
      prevWeekExpense,
      pctDiff: Math.abs(pctDiff),
      isSaving,
      topCategory,
      topCategoryAmount,
      topLoggerName,
      topLoggerCount,
      hasData: thisWeekExpense > 0 || prevWeekExpense > 0 || topLoggerCount > 0,
    };
  }, [transactions, members]);

  if (!insight.hasData) return null;

  return (
    <div className="rounded-[26px] bg-white p-4 sm:p-5 shadow-[0_8px_24px_rgba(17,24,39,0.05)] border border-black/5 space-y-3.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FFF4CC] text-[#D97706]">
            <Sparkles size={16} />
          </span>
          <div>
            <h3 className="font-display text-sm font-black text-[#1A1A22] leading-tight">
              {language === "en" ? "Weekly Couple Recap" : "Rekap Mingguan Berdua"}
            </h3>
            <p className="text-[11px] font-semibold text-[#6B7280]">
              {language === "en" ? "Last 7 days insight" : "Ringkasan 7 hari terakhir"}
            </p>
          </div>
        </div>
        <Link
          href="/statistics"
          className="rounded-full bg-[#F7F5F2] px-3 py-1 text-[11px] font-extrabold text-[#1A1A22] hover:bg-[#ECE8E4] transition"
        >
          Statistik ›
        </Link>
      </div>

      {/* Main Comparison Pill */}
      <div
        className={cn(
          "flex items-center justify-between gap-3 rounded-2xl px-3.5 py-3",
          insight.isSaving
            ? "bg-[#ECFDF5] text-[#065F46]"
            : "bg-[#FFFBEB] text-[#92400E]"
        )}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className={cn(
              "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
              insight.isSaving
                ? "bg-[#10B981] text-white"
                : "bg-[#F59E0B] text-white"
            )}
          >
            {insight.isSaving ? (
              <ArrowDownRight size={16} strokeWidth={2.8} />
            ) : (
              <ArrowUpRight size={16} strokeWidth={2.8} />
            )}
          </span>
          <div className="min-w-0">
            <p className="text-xs font-extrabold leading-snug">
              {insight.prevWeekExpense === 0
                ? language === "en"
                  ? "This week's total spending"
                  : "Total pengeluaran minggu ini"
                : insight.isSaving
                ? language === "en"
                  ? `Saved ${insight.pctDiff}% vs last week!`
                  : `Hemat ${insight.pctDiff}% dari minggu lalu!`
                : language === "en"
                ? `Up ${insight.pctDiff}% vs last week`
                : `Naik ${insight.pctDiff}% dari minggu lalu`}
            </p>
            <p className="text-[11px] font-semibold opacity-80 truncate">
              {maskIDR(insight.thisWeekExpense)}
            </p>
          </div>
        </div>
      </div>

      {/* 2 Mini Highlight Tiles */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="rounded-2xl bg-[#F7F5F2] p-3 space-y-1">
          <div className="flex items-center gap-1.5 text-[10px] font-bold text-[#6B7280]">
            <Flame size={12} className="text-[#EA580C]" />
            <span>{language === "en" ? "Top Category" : "Paling Besar"}</span>
          </div>
          <p className="font-display text-xs font-black text-[#1A1A22] truncate">
            {insight.topCategory}
          </p>
          <p className="text-[11px] font-bold text-[#6B7280] tabular-nums">
            {maskIDR(insight.topCategoryAmount)}
          </p>
        </div>

        <div className="rounded-2xl bg-[#F7F5F2] p-3 space-y-1">
          <div className="flex items-center gap-1.5 text-[10px] font-bold text-[#6B7280]">
            <Trophy size={12} className="text-[#D97706]" />
            <span>{language === "en" ? "Most Active" : "Paling Rajin"}</span>
          </div>
          <p className="font-display text-xs font-black text-[#1A1A22] truncate">
            {insight.topLoggerName}
          </p>
          <p className="text-[11px] font-bold text-[#6B7280]">
            {insight.topLoggerCount}{" "}
            {language === "en" ? "logs this week" : "catatan minggu ini"}
          </p>
        </div>
      </div>
    </div>
  );
}

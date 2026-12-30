"use client";

import React, { useMemo } from "react";
import { format, getDaysInMonth, parseISO } from "date-fns";
import { Transaction } from "@/types/database";
import { useDesignTheme } from "@/hooks/useDesignTheme";
import { formatCompactIDR } from "@/utils/currency";
import { cn } from "@/utils/cn";

interface MonthlyCalendarViewProps {
  selectedMonth: string; // YYYY-MM
  transactions: Transaction[];
  selectedDate: string;
  onSelectDate: (dateStr: string) => void;
  isPrivacyMode?: boolean;
}

const WEEKDAYS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

function shortAmount(val: number, isPrivacy: boolean): string {
  if (isPrivacy) return "•••";
  return formatCompactIDR(val).replace(/^Rp\s?/, "");
}

export function MonthlyCalendarView({
  selectedMonth,
  transactions,
  selectedDate,
  onSelectDate,
  isPrivacyMode = false,
}: MonthlyCalendarViewProps) {
  const { isCreso } = useDesignTheme();
  const todayStr = format(new Date(), "yyyy-MM-dd");

  const { firstDayOfWeek, daysInMonth, dailyTotals } = useMemo(() => {
    const firstDate = parseISO(`${selectedMonth}-01`);
    const firstDow = firstDate.getDay();
    const totalDays = getDaysInMonth(firstDate);
    const map = new Map<string, { income: number; expense: number }>();

    for (const tx of transactions) {
      const key = (tx.occurred_on || "").slice(0, 10);
      if (!key.startsWith(selectedMonth)) continue;
      const cur = map.get(key) || { income: 0, expense: 0 };
      const amt = Math.round(Number(tx.amount) || 0);
      if (tx.type === "income") cur.income += amt;
      else cur.expense += amt;
      map.set(key, cur);
    }

    return { firstDayOfWeek: firstDow, daysInMonth: totalDays, dailyTotals: map };
  }, [selectedMonth, transactions]);

  const cells: Array<{ day: number | null; dateStr: string }> = [];
  for (let i = 0; i < firstDayOfWeek; i += 1) {
    cells.push({ day: null, dateStr: `empty-${i}` });
  }
  for (let d = 1; d <= daysInMonth; d += 1) {
    const dd = String(d).padStart(2, "0");
    cells.push({ day: d, dateStr: `${selectedMonth}-${dd}` });
  }

  return (
    <div className="space-y-3">
      {/* Legend Bar */}
      <div className="flex items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-3 text-[11px] font-bold text-[#6B7280]">
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Masuk
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-[#FF2B7A]" />
            Keluar
          </span>
        </div>
        {selectedDate && (
          <button
            type="button"
            onClick={() => onSelectDate("")}
            className="rounded-full bg-[#F3F4F6] px-2.5 py-0.5 text-[10px] font-extrabold text-[#0B0B0D] hover:bg-[#CDFF00] transition"
          >
            Reset Tgl
          </button>
        )}
      </div>

      {/* Weekday Header */}
      <div className="grid grid-cols-7 gap-1.5 text-center">
        {WEEKDAYS.map((wd, idx) => (
          <div
            key={wd}
            className={cn(
              "text-[10px] font-extrabold uppercase tracking-wider py-1",
              idx === 0 ? "text-[#FF2B7A]" : "text-[#6B7280]"
            )}
          >
            {wd}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1.5">
        {cells.map((cell) => {
          if (cell.day === null) {
            return (
              <div
                key={cell.dateStr}
                className="min-h-[58px] sm:min-h-[68px] rounded-2xl bg-transparent"
              />
            );
          }

          const totals = dailyTotals.get(cell.dateStr);
          const isSelected = selectedDate === cell.dateStr;
          const isToday = cell.dateStr === todayStr;
          const hasData = Boolean(
            totals && (totals.income > 0 || totals.expense > 0)
          );

          return (
            <button
              key={cell.dateStr}
              type="button"
              onClick={() => onSelectDate(isSelected ? "" : cell.dateStr)}
              className={cn(
                "min-h-[58px] sm:min-h-[68px] rounded-2xl p-1.5 flex flex-col items-center justify-between text-center transition-all active:scale-95",
                isCreso
                  ? isSelected
                    ? "border-[1.5px] border-[#0B0B0D] bg-[#CDFF00] shadow-sm"
                    : hasData
                    ? "border border-[#0B0B0D]/15 bg-white hover:border-[#0B0B0D]/40"
                    : "border border-transparent bg-[#F8F9FB] hover:bg-white hover:border-[#0B0B0D]/15"
                  : isSelected
                  ? "border-2 border-d2-dark bg-d2-butter shadow-neo-sm"
                  : hasData
                  ? "border-2 border-d2-dark/40 bg-white hover:bg-d2-cream"
                  : "border border-d2-dark/15 bg-d2-cream/50 hover:bg-white"
              )}
            >
              <span
                className={cn(
                  "flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-black leading-none",
                  isToday && !isSelected
                    ? "bg-[#2219E3] text-white"
                    : "text-[#0B0B0D]"
                )}
              >
                {cell.day}
              </span>

              <div className="w-full space-y-0.5 leading-none overflow-hidden">
                {totals && totals.income > 0 && (
                  <p className="text-[8.5px] sm:text-[9.5px] font-extrabold text-emerald-600 truncate tabular-nums">
                    +{shortAmount(totals.income, isPrivacyMode)}
                  </p>
                )}
                {totals && totals.expense > 0 && (
                  <p className="text-[8.5px] sm:text-[9.5px] font-extrabold text-[#FF2B7A] truncate tabular-nums">
                    -{shortAmount(totals.expense, isPrivacyMode)}
                  </p>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

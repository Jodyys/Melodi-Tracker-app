"use client";

import React, { useMemo } from "react";
import { getDaysInMonth, parseISO } from "date-fns";
import { Transaction } from "@/types/database";
import { formatCompactIDR } from "@/utils/currency";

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
    <div className="space-y-2">
      <div className="grid grid-cols-7 gap-1 text-center">
        {WEEKDAYS.map((wd, idx) => (
          <div
            key={wd}
            className={`text-[10px] font-black uppercase py-1 ${
              idx === 0 ? "text-[#D9383A]" : "text-d2-muted"
            }`}
          >
            {wd}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((cell) => {
          if (cell.day === null) {
            return (
              <div
                key={cell.dateStr}
                className="min-h-[54px] sm:min-h-[64px] rounded-xl bg-d2-cream/35"
              />
            );
          }

          const totals = dailyTotals.get(cell.dateStr);
          const isSelected = selectedDate === cell.dateStr;
          const hasData = Boolean(
            totals && (totals.income > 0 || totals.expense > 0)
          );

          return (
            <button
              key={cell.dateStr}
              type="button"
              onClick={() =>
                onSelectDate(isSelected ? "" : cell.dateStr)
              }
              className={`min-h-[54px] sm:min-h-[64px] rounded-xl border-2 p-1 flex flex-col justify-between text-left transition-transform duration-75 active:scale-95 ${
                isSelected
                  ? "border-d2-dark bg-d2-butter shadow-neo-sm"
                  : hasData
                  ? "border-d2-dark/50 bg-white hover:bg-d2-cream"
                  : "border-d2-dark/15 bg-d2-cream/50 hover:bg-white"
              }`}
            >
              <span className="text-[10px] sm:text-[11px] font-black text-d2-dark leading-none">
                {cell.day}
              </span>
              <div className="space-y-0.5 leading-none overflow-hidden">
                {totals && totals.income > 0 && (
                  <p className="text-[8.5px] sm:text-[9.5px] font-black text-[#0D7A3E] truncate tabular-nums">
                    +{shortAmount(totals.income, isPrivacyMode)}
                  </p>
                )}
                {totals && totals.expense > 0 && (
                  <p className="text-[8.5px] sm:text-[9.5px] font-black text-[#D9383A] truncate tabular-nums">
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

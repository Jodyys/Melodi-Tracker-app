"use client";

import React from "react";
import { addMonths, format, parseISO, subMonths } from "date-fns";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";

interface MonthSelectorProps {
  monthYear: string;
  onChange: (nextMonthYear: string) => void;
}

export function MonthSelector({ monthYear, onChange }: MonthSelectorProps) {
  const currentParsed = parseISO(`${monthYear}-01`);

  const handlePrev = () => {
    const prev = subMonths(currentParsed, 1);
    onChange(format(prev, "yyyy-MM"));
  };

  const handleNext = () => {
    const next = addMonths(currentParsed, 1);
    onChange(format(next, "yyyy-MM"));
  };

  const formattedLabel = format(currentParsed, "MMMM yyyy");

  return (
    <div className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-d2-dark bg-white px-2 py-1.5 shadow-pop-sm">
      <button
        type="button"
        onClick={handlePrev}
        aria-label="Previous month"
        className="flex h-8 w-8 items-center justify-center rounded-xl text-d2-dark transition hover:bg-d2-cream active:scale-95"
      >
        <ChevronLeft size={18} />
      </button>

      <label className="relative flex cursor-pointer items-center gap-2 px-2.5 py-1 text-sm font-bold text-d2-dark">
        <Calendar size={15} className="text-d2-lavender-dark" />
        <span>{formattedLabel}</span>
        <input
          type="month"
          value={monthYear}
          onChange={(e) => {
            if (e.target.value) onChange(e.target.value);
          }}
          className="absolute inset-0 cursor-pointer opacity-0"
          aria-label="Select month and year"
        />
      </label>

      <button
        type="button"
        onClick={handleNext}
        aria-label="Next month"
        className="flex h-8 w-8 items-center justify-center rounded-xl text-d2-dark transition hover:bg-d2-cream active:scale-95"
      >
        <ChevronRight size={18} />
      </button>
    </div>
  );
}


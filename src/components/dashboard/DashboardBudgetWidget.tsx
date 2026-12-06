"use client";

import React from "react";
import Link from "next/link";
import { format, parseISO } from "date-fns";
import { AlertTriangle, Target } from "lucide-react";
import { Budget } from "@/types/database";
import { NeoCard } from "@/components/ui/NeoDesignSystem";
import { CapyAnimatedSticker } from "@/components/ui/BrandLogo";

interface DashboardBudgetWidgetProps {
  overallBudget: Budget | null;
  selectedMonth: string;
  totalExpenses: number;
  budgetProgressPercent: number;
  maskIDR: (val: number) => string;
  language?: "id" | "en";
}

export function DashboardBudgetWidget({
  overallBudget,
  selectedMonth,
  totalExpenses,
  budgetProgressPercent,
  maskIDR,
  language = "id",
}: DashboardBudgetWidgetProps) {
  const monthDate = parseISO(`${selectedMonth}-01`);

  return (
    <NeoCard className="p-4 sm:p-6 flex flex-col justify-between overflow-hidden">
      <div>
        <div className="flex items-start justify-between gap-2.5 mb-3.5 sm:mb-4">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border-2 border-d2-dark bg-d2-tosca shadow-neo-sm">
              <Target size={18} />
            </span>
            <div className="min-w-0">
              <h2 className="font-display text-base sm:text-lg font-black text-d2-dark leading-tight">
                {language === "en" ? "Budget Progress" : "Progres Budget"}
              </h2>
              <p className="text-[11px] sm:text-xs font-bold text-d2-muted leading-snug mt-0.5">
                Batas aman {format(monthDate, "MMMM yyyy")}
              </p>
            </div>
          </div>
          <Link
            href="/budget"
            className="text-xs font-black text-d2-dark underline whitespace-nowrap shrink-0 pt-1"
          >
            {language === "en" ? "Manage" : "Atur Budget"}
          </Link>
        </div>

        {!overallBudget ? (
          <div className="rounded-2xl border-2 border-dashed border-d2-dark/30 bg-d2-cream p-4 sm:p-5 text-center flex flex-col items-center">
            <span className="mb-2 inline-flex items-center rounded-full border-2 border-d2-dark bg-white px-3 py-0.5 text-[11px] font-black text-d2-dark shadow-neo-sm">
              Sedia budget sebelum boros! 🐸🌧️
            </span>
            <CapyAnimatedSticker
              variant="frogRain"
              size="md"
              interactive={true}
              showBubble={false}
              className="w-16 h-16 mb-1.5"
            />
            <p className="font-display text-sm font-black text-d2-dark">
              Belum ada target budget untuk bulan ini
            </p>
            <p className="mt-1 text-[11px] sm:text-xs font-bold text-d2-muted max-w-sm leading-snug">
              Pasang batas pengeluaran bulanan agar Capy bisa menghitung batas jajan harian aman kalian!
            </p>
            <Link
              href="/budget"
              className="mt-3 inline-flex items-center gap-1.5 rounded-xl border-2 border-d2-dark bg-d2-butter px-4 py-2 text-xs font-black text-d2-dark shadow-neo-sm active:scale-95 transition-transform duration-75"
            >
              Pasang Budget Bulanan
            </Link>
          </div>
        ) : (
          <div className="rounded-2xl border-2 border-d2-dark bg-d2-cream p-3.5 sm:p-5 space-y-3.5 sm:space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] sm:text-xs font-extrabold uppercase text-d2-muted">
                  Terpakai vs. Limit Bulanan
                </p>
                <p className="mt-1 font-display text-lg sm:text-xl font-black text-d2-dark tabular-nums">
                  {maskIDR(totalExpenses)}{" "}
                  <span className="text-xs sm:text-sm font-bold text-d2-muted whitespace-nowrap">
                    / {maskIDR(overallBudget.amount_limit)}
                  </span>
                </p>
              </div>
              <span
                className={`rounded-full border-2 border-d2-dark px-2.5 sm:px-3 py-1 text-[11px] sm:text-xs font-black whitespace-nowrap shrink-0 ${
                  budgetProgressPercent >= 100
                    ? "bg-d2-coral-light text-d2-dark"
                    : budgetProgressPercent >= 80
                    ? "bg-d2-butter text-d2-dark"
                    : "bg-d2-tosca text-d2-dark"
                }`}
              >
                {budgetProgressPercent}% Terpakai
              </span>
            </div>

            <div className="h-4 w-full rounded-full border-2 border-d2-dark bg-white overflow-hidden">
              <div
                style={{
                  width: `${Math.min(100, budgetProgressPercent)}%`,
                }}
                className={`h-full transition-all duration-500 ${
                  budgetProgressPercent >= 100
                    ? "bg-d2-coral"
                    : budgetProgressPercent >= 80
                    ? "bg-d2-butter"
                    : "bg-d2-tosca"
                }`}
              />
            </div>

            <div className="flex items-center justify-between text-xs font-extrabold">
              <span className="text-d2-muted">
                Sisa Budget:{" "}
                <strong className="text-d2-dark">
                  {maskIDR(
                    Math.max(0, overallBudget.amount_limit - totalExpenses)
                  )}
                </strong>
              </span>
              {budgetProgressPercent >= 80 && (
                <span className="inline-flex items-center gap-1 text-d2-coral-dark font-black">
                  <AlertTriangle size={14} />
                  {budgetProgressPercent >= 100
                    ? "Melebihi Budget!"
                    : "Hampir Penuh!"}
                </span>
              )}
            </div>

            {/* CAPY PANIC / WARNING ALERT BANNER */}
            {budgetProgressPercent >= 80 && (
              <div
                className={`rounded-2xl border-2 border-d2-dark p-3.5 shadow-neo-sm flex items-center gap-3 animate-in fade-in ${
                  budgetProgressPercent >= 100
                    ? "bg-d2-coral-light text-d2-dark"
                    : "bg-d2-butter-light text-d2-dark"
                }`}
              >
                <CapyAnimatedSticker
                  variant={budgetProgressPercent >= 100 ? "frogRain" : "orange"}
                  size="sm"
                  interactive={true}
                  bubbleText={
                    budgetProgressPercent >= 100
                      ? "Dompet menjerit! Rem jajan dulu gais 🚨"
                      : "Sisa dikit! Masih aman kalau hemat 🦫"
                  }
                  showBubble={false}
                  className="w-14 h-14 shrink-0"
                />
                <div className="min-w-0">
                  <p className="font-display text-xs sm:text-sm font-black">
                    {budgetProgressPercent >= 100
                      ? "🚨 Waduh Capy Panik: Overbudget!"
                      : "⚠️ Capy Waspada: Budget Menipis!"}
                  </p>
                  <p className="text-[11px] font-bold text-d2-dark/85 leading-snug">
                    {budgetProgressPercent >= 100
                      ? "Pengeluaran sudah tembus 100%! Yuk kompak rem jajan & masak bareng di rumah minggu ini."
                      : `Sudah terpakai ${budgetProgressPercent}%. Yuk jaga sisa saldo sampai gajian berikutnya!`}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </NeoCard>
  );
}


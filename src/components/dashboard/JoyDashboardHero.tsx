"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Flame,
  PieChart,
  Wallet,
  X,
} from "lucide-react";
import {
  JoyActionBudgetIcon,
  JoyActionCatatIcon,
  JoyActionCatatanIcon,
  JoyActionNabungIcon,
} from "@/components/ui/JoyIcons";

interface JoyDashboardHeroProps {
  userName: string;
  personalNetFormatted: string;
  personalExpenseFormatted: string;
  streakDays: number;
  isPrivacyMode: boolean;
  onTogglePrivacy: () => void;
  language: "id" | "en";
}

const DAY_SHORT_ID = ["Mg", "Sn", "Sl", "Rb", "Km", "Jm", "Sb"];
const FULL_WEEK_LABELS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

function getLast5DaysLabels(): string[] {
  const today = new Date();
  const labels: string[] = [];
  for (let offset = -4; offset <= 0; offset += 1) {
    const d = new Date(today);
    d.setDate(today.getDate() + offset);
    labels.push(DAY_SHORT_ID[d.getDay()]);
  }
  return labels;
}

/**
 * Checks whether a Monday-based weekday index (0=Sen .. 6=Min) falls inside
 * the active streak window ending today, keeping Beranda & Detail 100% synced.
 */
function isWeekdayChecked(monBasedIdx: number, streakDays: number): boolean {
  if (streakDays <= 0) return false;
  const todayMonIdx = (new Date().getDay() + 6) % 7; // 0=Sen .. 6=Min
  const daysAgo = todayMonIdx - monBasedIdx;
  return daysAgo >= 0 && daysAgo < Math.min(streakDays, 7);
}

export function JoyDashboardHero({
  userName,
  personalNetFormatted,
  personalExpenseFormatted,
  streakDays,
  isPrivacyMode,
  onTogglePrivacy,
  language,
}: JoyDashboardHeroProps) {
  const [isStreakOpen, setIsStreakOpen] = useState(false);

  useEffect(() => {
    if (!isStreakOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsStreakOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isStreakOpen]);

  return (
    <div className="space-y-4">
      {/* JOY HERO BALANCE CARD (Soft Sky-Blue Gradient + Mascot) */}
      <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-white via-white to-[#DFF2FF] p-5 sm:p-6 shadow-[0_10px_30px_rgba(17,24,39,0.06)] border border-black/5">
        <div className="relative z-10 flex items-start justify-between gap-2">
          <div>
            <p className="text-xs font-semibold text-[#6B7280]">
              {language === "en" ? `Hi ${userName}, your balance` : `Saldo ${userName}`}
            </p>
            <p className="mt-1 font-display text-3xl sm:text-4xl font-black text-[#1A1A22] tabular-nums tracking-tight">
              {personalNetFormatted}
            </p>
          </div>
          <button
            type="button"
            onClick={onTogglePrivacy}
            aria-label={isPrivacyMode ? "Tampilkan saldo" : "Sembunyikan saldo"}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/80 text-[#1A1A22] shadow-sm hover:bg-white transition"
          >
            {isPrivacyMode ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        </div>

        {/* Soft Insight Pill */}
        <Link
          href="/statistics"
          className="relative z-10 mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1 text-[11px] font-bold text-[#374151] shadow-xs hover:bg-white transition"
        >
          <span>✨</span>
          <span>
            {language === "en"
              ? "View monthly financial insights ›"
              : "Lihat ringkasan hemat bulan ini ›"}
          </span>
        </Link>

        {/* Bottom Pill Action Buttons */}
        <div className="relative z-10 mt-5 flex items-center gap-2.5">
          <Link
            href="/transactions"
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-extrabold text-[#1A1A22] shadow-sm hover:bg-[#F3F4F6] transition"
          >
            <Wallet size={14} />
            <span>{language === "en" ? "Wallet" : "Dompet"}</span>
          </Link>
          <Link
            href="/statistics"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#1A1A22] px-4 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-[#2E2E3A] transition"
          >
            <ArrowRight size={14} />
            <span>Insight</span>
          </Link>
        </div>

        {/* Fresh Capybara Mascot on Bottom-Right (Cleanly Positioned) */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/mascots/capy-joy-hero.png"
          alt="Maskot Melodi"
          draggable={false}
          className="pointer-events-none absolute right-3 bottom-3 h-24 w-24 sm:h-28 sm:w-28 object-contain select-none drop-shadow-sm"
        />
      </div>

      {/* 4 BESPOKE GLOSSY APP-ICON QUICK ACTIONS */}
      <div className="grid grid-cols-4 gap-3 pt-1">
        <Link
          href="/transactions/new"
          className="group flex flex-col items-center gap-1.5"
        >
          <div className="transition group-hover:scale-105 active:scale-95 drop-shadow-[0_8px_16px_rgba(16,185,129,0.28)]">
            <JoyActionCatatIcon className="h-14 w-14" />
          </div>
          <span className="text-xs font-bold text-[#1A1A22]">
            {language === "en" ? "Log" : "Catat"}
          </span>
        </Link>

        <Link
          href="/budget"
          className="group flex flex-col items-center gap-1.5"
        >
          <div className="transition group-hover:scale-105 active:scale-95 drop-shadow-[0_8px_16px_rgba(124,58,237,0.28)]">
            <JoyActionBudgetIcon className="h-14 w-14" />
          </div>
          <span className="text-xs font-bold text-[#1A1A22]">
            Budget
          </span>
        </Link>

        <Link
          href="/savings"
          className="group flex flex-col items-center gap-1.5"
        >
          <div className="transition group-hover:scale-105 active:scale-95 drop-shadow-[0_8px_16px_rgba(234,88,12,0.28)]">
            <JoyActionNabungIcon className="h-14 w-14" />
          </div>
          <span className="text-xs font-bold text-[#1A1A22]">
            {language === "en" ? "Save" : "Nabung"}
          </span>
        </Link>

        <Link
          href="/notes"
          className="group flex flex-col items-center gap-1.5"
        >
          <div className="transition group-hover:scale-105 active:scale-95 drop-shadow-[0_8px_16px_rgba(2,132,199,0.24)]">
            <JoyActionCatatanIcon className="h-14 w-14" />
          </div>
          <span className="text-xs font-bold text-[#1A1A22]">
            {language === "en" ? "Notes" : "Catatan"}
          </span>
        </Link>
      </div>

      {/* MONTHLY EXPENSE SUMMARY PILL CARD */}
      <Link
        href="/statistics"
        className="flex items-center justify-between gap-3 rounded-3xl bg-white px-4 py-3.5 shadow-[0_8px_24px_rgba(17,24,39,0.05)] border border-black/5 transition hover:shadow-md"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#FFF6DC] text-[#D97706]">
            <PieChart size={20} />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#6B7280]">
              {language === "en" ? "Spent this month" : "Pengeluaran bulan ini"}
            </p>
            <p className="font-display text-lg font-black text-[#1A1A22] tabular-nums truncate">
              {personalExpenseFormatted}
            </p>
          </div>
        </div>
        <span className="rounded-full bg-[#F7F7F9] px-3 py-1 text-[11px] font-extrabold text-[#1A1A22] shrink-0">
          Detail ›
        </span>
      </Link>

      {/* VIBRANT ORANGE DAILY STREAK CARD (Clickable & Cleanly Aligned) */}
      <button
        type="button"
        onClick={() => setIsStreakOpen(true)}
        className="relative w-full text-left overflow-hidden rounded-[28px] bg-gradient-to-br from-[#FF9F1C] via-[#FF8A00] to-[#EE6C00] p-5 text-white shadow-[0_12px_28px_rgba(244,107,0,0.28)] transition hover:brightness-[1.03] active:scale-[0.985]"
      >
        <span className="absolute right-4 top-4 z-20 rounded-full bg-white/20 px-3 py-1 text-[11px] font-extrabold text-white backdrop-blur-xs">
          Detail ›
        </span>

        <div className="relative z-10 pr-24">
          <div className="flex items-center gap-1.5">
            <Flame size={22} className="fill-[#FFE066] text-[#FFE066]" />
            <h3 className="font-display text-2xl font-black tracking-tight">
              {streakDays} {language === "en" ? "Days" : "Hari"}
            </h3>
          </div>
          <p className="mt-1 text-xs font-bold text-white/95">
            {streakDays > 0
              ? language === "en"
                ? "Awesome! Today's tracking is on point!"
                : "Mantap! Catatan hari ini sudah aman!"
              : language === "en"
                ? "Start logging today to build your streak!"
                : "Yuk catat hari ini biar streak mulai jalan!"}
          </p>

          {/* Accurate Last-5-Days Streak Check-in Dots */}
          <div className="mt-4 flex items-center gap-2.5">
            {getLast5DaysLabels().map((day, idx) => {
              const checked =
                streakDays > 0 && idx >= 5 - Math.min(streakDays, 5);
              return (
                <div key={`${day}-${idx}`} className="flex flex-col items-center gap-1">
                  <span className="text-[10px] font-bold text-white/85">
                    {day}
                  </span>
                  <span
                    className={
                      checked
                        ? "flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#EE6C00] shadow-xs"
                        : "flex h-7 w-7 items-center justify-center rounded-full bg-white/25 text-transparent"
                    }
                  >
                    <Check size={14} strokeWidth={3} />
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Mascot neatly positioned inside bottom-right of Streak Card */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/mascots/capy-onsen.png"
          alt="Capy Streak"
          draggable={false}
          className="pointer-events-none absolute right-2.5 bottom-2 h-20 w-20 sm:h-24 sm:w-24 object-contain select-none drop-shadow-md"
        />
      </button>

      {/* INTERACTIVE WEEKLY STREAK DETAIL MODAL */}
      {isStreakOpen && (
        <div
          role="presentation"
          className="fixed inset-0 z-[95] flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
          onClick={() => setIsStreakOpen(false)}
        >
          <div
            role="presentation"
            className="relative w-full max-w-sm overflow-hidden rounded-[28px] bg-[#F7F5F2] shadow-2xl border border-black/5"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Orange Header */}
            <div className="relative bg-gradient-to-br from-[#FF9F1C] via-[#FF8A00] to-[#EE6C00] p-5 pb-6 text-white">
              <button
                type="button"
                onClick={() => setIsStreakOpen(false)}
                aria-label="Tutup"
                className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-white/20 text-white hover:bg-white/30 transition"
              >
                <X size={16} />
              </button>

              <div className="flex items-center gap-3">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-xs shadow-inner">
                  <Flame size={30} className="fill-[#FFE066] text-[#FFE066]" />
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-white/85">
                    {language === "en" ? "Weekly Streak" : "Streak Mingguan"}
                  </p>
                  <h3 className="font-display text-3xl font-black leading-tight">
                    {streakDays} {language === "en" ? "Days" : "Hari"} 🔥
                  </h3>
                </div>
              </div>
              <p className="mt-3 text-xs font-semibold text-white/95 leading-relaxed">
                {streakDays >= 7
                  ? language === "en"
                    ? "Unstoppable! You've tracked your finances all week!"
                    : "Luar biasa! Kamu konsisten catat keuangan seminggu penuh!"
                  : language === "en"
                    ? "Keep logging daily to build a healthy money habit together!"
                    : "Terus catat pengeluaran tiap hari biar kebiasaan hemat makin kuat!"}
              </p>
            </div>

            {/* 7-Day Progress Body */}
            <div className="p-5 space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-xs font-extrabold text-[#29222E]">
                    {language === "en" ? "This Week's Progress" : "Progres Minggu Ini"}
                  </span>
                  <span className="rounded-full bg-[#FFF3DF] px-2.5 py-0.5 text-[11px] font-extrabold text-[#D97706]">
                    {Math.min(streakDays, 7)}/7 {language === "en" ? "days" : "hari"}
                  </span>
                </div>

                <div className="grid grid-cols-7 gap-1.5 rounded-2xl bg-white p-3 border border-black/5 shadow-xs">
                  {FULL_WEEK_LABELS.map((day, idx) => {
                    const checked = isWeekdayChecked(idx, streakDays);
                    return (
                      <div key={day} className="flex flex-col items-center gap-1.5">
                        <span className="text-[10px] font-bold text-[#6E6370]">
                          {day}
                        </span>
                        <span
                          className={
                            checked
                              ? "flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#FF9F1C] to-[#EE6C00] text-white shadow-xs"
                              : "flex h-8 w-8 items-center justify-center rounded-full bg-[#F1ECE6] text-[#B8AFA8]"
                          }
                        >
                          <Check size={14} strokeWidth={3} />
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center gap-2.5 pt-1">
                <Link
                  href="/transactions/new"
                  onClick={() => setIsStreakOpen(false)}
                  className="flex-1 rounded-2xl bg-[#29222E] py-3 text-center text-xs font-extrabold text-white shadow-sm hover:bg-[#3A3140] transition"
                >
                  {language === "en" ? "+ Log Today" : "+ Catat Hari Ini"}
                </Link>
                <button
                  type="button"
                  onClick={() => setIsStreakOpen(false)}
                  className="rounded-2xl bg-[#ECE8E4] px-4 py-3 text-xs font-extrabold text-[#29222E] hover:bg-[#E2DCD6] transition"
                >
                  {language === "en" ? "Close" : "Tutup"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

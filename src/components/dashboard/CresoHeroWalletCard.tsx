"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  BarChart3,
  Check,
  Eye,
  EyeOff,
  PiggyBank,
  Plus,
  StickyNote,
  Target,
  Wallet,
} from "lucide-react";

interface CresoHeroWalletCardProps {
  userName: string;
  coupleName?: string;
  personalNetFormatted: string;
  personalIncomeFormatted: string;
  personalExpenseFormatted: string;
  isPrivacyMode: boolean;
  onTogglePrivacy: () => void;
  language: "id" | "en";
}

export function CresoHeroWalletCard({
  userName,
  coupleName,
  personalNetFormatted,
  personalIncomeFormatted,
  personalExpenseFormatted,
  isPrivacyMode,
  onTogglePrivacy,
  language,
}: CresoHeroWalletCardProps) {
  return (
    <div className="space-y-5">
      {/* RESPONSIVE HERO ROW: Stacked on Mobile, 12-Col Fintech Dashboard on Desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* MELODI NEO SPLIT GEOMETRIC HERO WALLET CARD */}
        <div className="lg:col-span-7 relative flex flex-col justify-between overflow-hidden rounded-[26px] border-[1.5px] border-[#0B0B0D] bg-white shadow-[0_10px_28px_rgba(11,11,13,0.08)]">
          {/* Top White Greeting Section */}
          <div className="relative flex items-center justify-between px-5 py-4 sm:px-6 sm:py-5">
            <div className="relative z-10 min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                {language === "en" ? "Welcome back" : "Hai"}
              </p>
              <h2 className="font-display text-xl sm:text-2xl font-black text-[#0B0B0D] tracking-tight truncate">
                {userName}
              </h2>
              {coupleName && (
                <span className="mt-1 inline-flex items-center rounded-full bg-[#ECEBFF] px-2.5 py-0.5 text-[10px] font-extrabold text-[#2219E3]">
                  {coupleName}
                </span>
              )}
            </div>

            {/* Right Diagonal Lilac-Purple Accent + Capybara Mascot */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-0 top-0 bottom-0 w-28 sm:w-36 bg-[#A97BFF] border-l-[1.5px] border-[#0B0B0D]"
              style={{ clipPath: "polygon(24% 0, 100% 0, 100% 100%, 0% 100%)" }}
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/mascots/capy-boba-sip.png"
              alt="Maskot Capybara"
              draggable={false}
              className="relative z-10 h-14 w-14 sm:h-16 sm:w-16 object-contain drop-shadow-sm select-none"
            />
          </div>

          {/* Bottom Electric Acid-Lime Personal Balance Section */}
          <div className="relative border-t-[1.5px] border-[#0B0B0D] bg-[#CDFF00] px-5 py-4 sm:px-6 sm:py-5">
            {/* Right Black Geometric Slice */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-0 top-0 bottom-0 w-12 sm:w-20 bg-[#0B0B0D]"
              style={{ clipPath: "polygon(38% 0, 100% 0, 100% 100%, 0% 100%)" }}
            />

            <div className="relative z-10 flex items-center justify-between gap-3 pr-8 sm:pr-14">
              <div className="flex items-center gap-3.5 min-w-0">
                {/* Sleek Dark Wallet Icon Badge */}
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#0B0B0D] text-[#CDFF00] shadow-sm">
                  <Wallet size={20} strokeWidth={2.2} />
                </div>

                <div className="min-w-0">
                  <p className="text-[11px] font-extrabold uppercase tracking-wide text-[#0B0B0D]/70">
                    {language === "en" ? "Your Balance" : "Saldo Kamu"}
                  </p>
                  <div className="mt-0.5 flex items-center gap-2">
                    <p className="font-display text-2xl sm:text-3xl font-black text-[#0B0B0D] tabular-nums truncate leading-tight">
                      {personalNetFormatted}
                    </p>
                    <button
                      type="button"
                      onClick={onTogglePrivacy}
                      aria-label={isPrivacyMode ? "Tampilkan saldo" : "Sembunyikan saldo"}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0B0B0D]/10 text-[#0B0B0D] hover:bg-[#0B0B0D]/20 transition"
                    >
                      {isPrivacyMode ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* NEO TWO-TONE BLACK-HEADER PERSONAL STAT CARDS */}
        <div className="lg:col-span-5 grid grid-cols-2 lg:grid-cols-1 gap-3">
          <div className="overflow-hidden rounded-3xl border-[1.5px] border-[#0B0B0D]/15 bg-white shadow-[0_6px_20px_rgba(11,11,13,0.05)] flex flex-col justify-between">
            <div className="bg-[#0B0B0D] px-4 py-2 flex items-center justify-between">
              <span className="text-xs font-bold text-white">
                {language === "en" ? "Your Income" : "Pemasukan Kamu"}
              </span>
              <ArrowDownLeft size={14} className="text-[#CDFF00]" />
            </div>
            <div className="p-3.5 sm:p-4 flex items-baseline justify-between gap-2">
              <p className="font-display text-base sm:text-xl font-black text-[#0B0B0D] tabular-nums truncate">
                {personalIncomeFormatted}
              </p>
              <span className="hidden sm:inline text-[11px] font-bold text-emerald-600 shrink-0">
                ▲ {language === "en" ? "In" : "Masuk"}
              </span>
            </div>
          </div>

          <div className="overflow-hidden rounded-3xl border-[1.5px] border-[#0B0B0D]/15 bg-white shadow-[0_6px_20px_rgba(11,11,13,0.05)] flex flex-col justify-between">
            <div className="bg-[#0B0B0D] px-4 py-2 flex items-center justify-between">
              <span className="text-xs font-bold text-white">
                {language === "en" ? "Your Expense" : "Pengeluaran Kamu"}
              </span>
              <ArrowUpRight size={14} className="text-[#FF2B7A]" />
            </div>
            <div className="p-3.5 sm:p-4 flex items-baseline justify-between gap-2">
              <p className="font-display text-base sm:text-xl font-black text-[#0B0B0D] tabular-nums truncate">
                {personalExpenseFormatted}
              </p>
              <span className="hidden sm:inline text-[11px] font-bold text-[#FF2B7A] shrink-0">
                ▼ {language === "en" ? "Out" : "Keluar"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* NEO CIRCULAR QUICK FEATURE SHORTCUTS ROW (Horizontal Scroll on Mobile, 6-Col Grid on Desktop) */}
      <div className="flex items-start gap-3 sm:gap-4 overflow-x-auto pb-1 lg:grid lg:grid-cols-6 lg:overflow-visible">
        <Link
          href="/transactions/new"
          className="group flex flex-col items-center gap-1.5 shrink-0 w-16 lg:w-auto lg:rounded-2xl lg:border lg:border-[#0B0B0D]/10 lg:bg-white lg:py-3 lg:hover:border-[#0B0B0D] transition"
        >
          <div className="flex h-14 w-14 lg:h-11 lg:w-11 items-center justify-center rounded-full bg-[#CDFF00] border-[1.5px] border-[#0B0B0D] text-[#0B0B0D] transition group-hover:scale-105">
            <Plus size={22} strokeWidth={2.6} />
          </div>
          <span className="text-xs font-bold text-[#0B0B0D]">
            {language === "en" ? "Add" : "Catat"}
          </span>
        </Link>

        <Link
          href="/transactions"
          className="group flex flex-col items-center gap-1.5 shrink-0 w-16 lg:w-auto lg:rounded-2xl lg:border lg:border-[#0B0B0D]/10 lg:bg-white lg:py-3 lg:hover:border-[#0B0B0D] transition"
        >
          <div className="relative flex h-14 w-14 lg:h-11 lg:w-11 items-center justify-center rounded-full bg-white border-[1.5px] border-[#0B0B0D] text-[#0B0B0D] shadow-sm transition group-hover:bg-[#F5F6F8]">
            <ArrowLeftRight size={20} strokeWidth={2.2} />
            <span className="absolute -top-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#0B0B0D] text-white">
              <Check size={11} strokeWidth={3} />
            </span>
          </div>
          <span className="text-xs font-bold text-[#0B0B0D]">
            {language === "en" ? "History" : "Transaksi"}
          </span>
        </Link>

        <Link
          href="/budget"
          className="group flex flex-col items-center gap-1.5 shrink-0 w-16 lg:w-auto lg:rounded-2xl lg:border lg:border-[#0B0B0D]/10 lg:bg-white lg:py-3 lg:hover:border-[#0B0B0D] transition"
        >
          <div className="flex h-14 w-14 lg:h-11 lg:w-11 items-center justify-center rounded-full bg-[#F8F9FB] border border-[#0B0B0D]/15 text-[#2219E3] transition group-hover:border-[#0B0B0D]">
            <Target size={20} strokeWidth={2.2} />
          </div>
          <span className="text-xs font-bold text-[#0B0B0D]">Budget</span>
        </Link>

        <Link
          href="/notes"
          className="group flex flex-col items-center gap-1.5 shrink-0 w-16 lg:w-auto lg:rounded-2xl lg:border lg:border-[#0B0B0D]/10 lg:bg-white lg:py-3 lg:hover:border-[#0B0B0D] transition"
        >
          <div className="flex h-14 w-14 lg:h-11 lg:w-11 items-center justify-center rounded-full bg-[#F8F9FB] border border-[#0B0B0D]/15 text-[#7C3AED] transition group-hover:border-[#0B0B0D]">
            <StickyNote size={20} strokeWidth={2.2} />
          </div>
          <span className="text-xs font-bold text-[#0B0B0D]">
            {language === "en" ? "Notes" : "Catatan"}
          </span>
        </Link>

        <Link
          href="/savings"
          className="group flex flex-col items-center gap-1.5 shrink-0 w-16 lg:w-auto lg:rounded-2xl lg:border lg:border-[#0B0B0D]/10 lg:bg-white lg:py-3 lg:hover:border-[#0B0B0D] transition"
        >
          <div className="flex h-14 w-14 lg:h-11 lg:w-11 items-center justify-center rounded-full bg-[#F8F9FB] border border-[#0B0B0D]/15 text-[#FF2B7A] transition group-hover:border-[#0B0B0D]">
            <PiggyBank size={20} strokeWidth={2.2} />
          </div>
          <span className="text-xs font-bold text-[#0B0B0D]">
            {language === "en" ? "Savings" : "Tabungan"}
          </span>
        </Link>

        <Link
          href="/statistics"
          className="group flex flex-col items-center gap-1.5 shrink-0 w-16 lg:w-auto lg:rounded-2xl lg:border lg:border-[#0B0B0D]/10 lg:bg-white lg:py-3 lg:hover:border-[#0B0B0D] transition"
        >
          <div className="flex h-14 w-14 lg:h-11 lg:w-11 items-center justify-center rounded-full bg-[#F8F9FB] border border-[#0B0B0D]/15 text-[#0B0B0D] transition group-hover:bg-[#A97BFF]/25 group-hover:border-[#0B0B0D]">
            <BarChart3 size={20} strokeWidth={2.2} />
          </div>
          <span className="text-xs font-bold text-[#0B0B0D]">
            {language === "en" ? "Report" : "Laporan"}
          </span>
        </Link>
      </div>
    </div>
  );
}

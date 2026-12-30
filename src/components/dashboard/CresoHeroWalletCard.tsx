"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowDownLeft,
  ArrowUpRight,
  BarChart3,
  Check,
  Eye,
  EyeOff,
  PiggyBank,
  Plus,
  Target,
  Wallet,
} from "lucide-react";

interface PartnerQuickItem {
  userId: string;
  fullName: string;
  netFormatted: string;
  incomeFormatted: string;
  expenseFormatted: string;
}

interface CresoHeroWalletCardProps {
  userName: string;
  coupleName?: string;
  totalNetFormatted: string;
  totalIncomeFormatted: string;
  totalExpenseFormatted: string;
  isPrivacyMode: boolean;
  onTogglePrivacy: () => void;
  partners: PartnerQuickItem[];
  language: "id" | "en";
}

export function CresoHeroWalletCard({
  userName,
  coupleName,
  totalNetFormatted,
  totalIncomeFormatted,
  totalExpenseFormatted,
  isPrivacyMode,
  onTogglePrivacy,
  partners,
  language,
}: CresoHeroWalletCardProps) {
  return (
    <div className="space-y-5">
      {/* CRESO SPLIT GEOMETRIC HERO WALLET CARD */}
      <div className="relative overflow-hidden rounded-[28px] border-[1.5px] border-[#0B0B0D] bg-white shadow-[0_12px_32px_rgba(11,11,13,0.08)]">
        {/* Top White Greeting Section */}
        <div className="relative flex items-center justify-between px-5 pt-5 pb-4 sm:px-7 sm:pt-6">
          {/* Left Hot-Pink Geometric Peek */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -left-2 top-6 h-8 w-4 rounded-r-full bg-[#FF2B7A] border border-[#0B0B0D]"
          />
          <div className="relative z-10 pl-1">
            <p className="text-xs font-semibold text-[#6B7280]">
              {language === "en" ? "Hey" : "Hai"}
            </p>
            <h2 className="font-display text-lg sm:text-xl font-black text-[#0B0B0D] tracking-tight">
              {userName}
            </h2>
            {coupleName && (
              <p className="text-[11px] font-bold text-[#2219E3] mt-0.5">
                {coupleName}
              </p>
            )}
          </div>

          {/* Right Diagonal Lilac-Purple Accent */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-0 top-0 bottom-0 w-24 sm:w-36 bg-[#A97BFF] border-l-[1.5px] border-[#0B0B0D]"
            style={{ clipPath: "polygon(28% 0, 100% 0, 100% 100%, 0% 100%)" }}
          />
        </div>

        {/* Bottom Electric Acid-Lime Balance Section */}
        <div className="relative border-t-[1.5px] border-[#0B0B0D] bg-[#CDFF00] px-5 py-5 sm:px-7 sm:py-6">
          {/* Right Black Geometric Slice */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-0 top-0 bottom-0 w-16 sm:w-24 bg-[#0B0B0D]"
            style={{ clipPath: "polygon(35% 0, 100% 0, 100% 100%, 0% 100%)" }}
          />

          <div className="relative z-10 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              {/* Signature Hot-Pink & Outline Circle Accent */}
              <div className="relative flex h-11 w-11 shrink-0 items-center justify-center">
                <span
                  aria-hidden="true"
                  className="absolute -top-1.5 left-1 h-7 w-7 rounded-full border border-[#0B0B0D]/60"
                />
                <span className="relative h-7 w-7 rounded-full bg-[#FF2B7A] border-[1.5px] border-[#0B0B0D] flex items-center justify-center text-white">
                  <Wallet size={14} />
                </span>
              </div>

              <div className="min-w-0">
                <p className="text-xs font-bold text-[#0B0B0D]/75">
                  {language === "en" ? "Total Assets" : "Total Saldo Bersama"}
                </p>
                <div className="mt-0.5 flex items-center gap-2">
                  <p className="font-display text-2xl sm:text-3xl font-black text-[#0B0B0D] tabular-nums truncate">
                    {totalNetFormatted}
                  </p>
                  <button
                    type="button"
                    onClick={onTogglePrivacy}
                    aria-label={isPrivacyMode ? "Tampilkan saldo" : "Sembunyikan saldo"}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0B0B0D]/10 text-[#0B0B0D] hover:bg-[#0B0B0D]/20 transition"
                  >
                    {isPrivacyMode ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            </div>

            {/* Smart Card Chip Graphic */}
            <div
              aria-hidden="true"
              className="hidden sm:flex h-9 w-12 shrink-0 items-center justify-center rounded-lg border-[1.5px] border-[#0B0B0D] bg-white/95 shadow-sm"
            >
              <div className="grid grid-cols-3 gap-0.5 w-8 h-5">
                <span className="rounded-[2px] border border-[#0B0B0D]/40" />
                <span className="rounded-[2px] border border-[#0B0B0D]/40" />
                <span className="rounded-[2px] border border-[#0B0B0D]/40" />
                <span className="rounded-[2px] border border-[#0B0B0D]/40" />
                <span className="rounded-[2px] border border-[#0B0B0D]/40 bg-[#A97BFF]/40" />
                <span className="rounded-[2px] border border-[#0B0B0D]/40" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CRESO CIRCULAR QUICK ACTIONS ROW (Like + Add, ETH, BNB, USDT) */}
      <div className="flex items-start gap-3 sm:gap-4 overflow-x-auto pb-1">
        <Link
          href="/transactions/new"
          className="group flex flex-col items-center gap-1.5 shrink-0 w-16"
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F3F4F6] border border-[#0B0B0D]/15 text-[#0B0B0D] transition group-hover:bg-[#CDFF00] group-hover:border-[#0B0B0D]">
            <Plus size={22} strokeWidth={2.2} />
          </div>
          <span className="text-xs font-bold text-[#0B0B0D]">
            {language === "en" ? "Add" : "Catat"}
          </span>
        </Link>

        {partners.map((partner, idx) => (
          <Link
            key={partner.userId}
            href="/transactions"
            className="group flex flex-col items-center gap-1.5 shrink-0 min-w-[74px]"
          >
            <div
              className={
                idx === 0
                  ? "relative flex h-14 w-14 items-center justify-center rounded-full bg-white border-[1.5px] border-[#0B0B0D] shadow-sm"
                  : "relative flex h-14 w-14 items-center justify-center rounded-full bg-[#F8F9FB] border border-[#0B0B0D]/15"
              }
            >
              <span className="font-display text-sm font-black text-[#0B0B0D]">
                {partner.fullName.slice(0, 2).toUpperCase()}
              </span>
              {idx === 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#0B0B0D] text-white">
                  <Check size={11} strokeWidth={3} />
                </span>
              )}
            </div>
            <div className="text-center">
              <p className="text-xs font-bold text-[#0B0B0D] truncate max-w-[78px]">
                {partner.fullName.split(" ")[0]}
              </p>
              <p className="text-[10px] font-semibold text-[#6B7280] tabular-nums truncate max-w-[78px]">
                {partner.netFormatted}
              </p>
            </div>
          </Link>
        ))}

        <Link
          href="/budget"
          className="group flex flex-col items-center gap-1.5 shrink-0 w-16"
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F8F9FB] border border-[#0B0B0D]/15 text-[#2219E3] transition group-hover:border-[#0B0B0D]">
            <Target size={20} strokeWidth={2.2} />
          </div>
          <span className="text-xs font-bold text-[#0B0B0D]">Budget</span>
        </Link>

        <Link
          href="/savings"
          className="group flex flex-col items-center gap-1.5 shrink-0 w-16"
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F8F9FB] border border-[#0B0B0D]/15 text-[#FF2B7A] transition group-hover:border-[#0B0B0D]">
            <PiggyBank size={20} strokeWidth={2.2} />
          </div>
          <span className="text-xs font-bold text-[#0B0B0D]">
            {language === "en" ? "Savings" : "Tabungan"}
          </span>
        </Link>

        <Link
          href="/statistics"
          className="group flex flex-col items-center gap-1.5 shrink-0 w-16"
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F8F9FB] border border-[#0B0B0D]/15 text-[#0B0B0D] transition group-hover:bg-[#A97BFF]/25 group-hover:border-[#0B0B0D]">
            <BarChart3 size={20} strokeWidth={2.2} />
          </div>
          <span className="text-xs font-bold text-[#0B0B0D]">
            {language === "en" ? "Report" : "Laporan"}
          </span>
        </Link>
      </div>

      {/* CRESO TWO-TONE BLACK-HEADER STAT CARDS (Like Market Cap / NFT Cap) */}
      <div className="grid grid-cols-2 gap-3">
        <div className="overflow-hidden rounded-3xl border-[1.5px] border-[#0B0B0D]/15 bg-white shadow-[0_6px_20px_rgba(11,11,13,0.05)]">
          <div className="bg-[#0B0B0D] px-4 py-2.5 flex items-center justify-between">
            <span className="text-xs font-bold text-white">
              {language === "en" ? "Total Income" : "Pemasukan"}
            </span>
            <ArrowDownLeft size={14} className="text-[#CDFF00]" />
          </div>
          <div className="p-4">
            <p className="font-display text-lg sm:text-2xl font-black text-[#0B0B0D] tabular-nums truncate">
              {totalIncomeFormatted}
            </p>
            <p className="mt-1 text-[11px] font-bold text-emerald-600">
              ▲ {language === "en" ? "Cash In" : "Arus Masuk"}
            </p>
          </div>
        </div>

        <div className="overflow-hidden rounded-3xl border-[1.5px] border-[#0B0B0D]/15 bg-white shadow-[0_6px_20px_rgba(11,11,13,0.05)]">
          <div className="bg-[#0B0B0D] px-4 py-2.5 flex items-center justify-between">
            <span className="text-xs font-bold text-white">
              {language === "en" ? "Total Expense" : "Pengeluaran"}
            </span>
            <ArrowUpRight size={14} className="text-[#FF2B7A]" />
          </div>
          <div className="p-4">
            <p className="font-display text-lg sm:text-2xl font-black text-[#0B0B0D] tabular-nums truncate">
              {totalExpenseFormatted}
            </p>
            <p className="mt-1 text-[11px] font-bold text-[#FF2B7A]">
              ▼ {language === "en" ? "Cash Out" : "Arus Keluar"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

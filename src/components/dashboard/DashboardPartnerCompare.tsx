"use client";

import React from "react";
import { HeartHandshake } from "lucide-react";
import { CoupleMember, PartnerFinancialBreakdown, Transaction } from "@/types/database";
import { PartnerAvatar } from "@/components/ui/BrandLogo";
import { NeoCard } from "@/components/ui/NeoDesignSystem";
import { CoupleReimbursementCard } from "./CoupleReimbursementCard";

interface DashboardPartnerCompareProps {
  partnerBreakdowns: PartnerFinancialBreakdown[];
  totalIncome: number;
  totalExpenses: number;
  currentUserId?: string;
  isActiveTab?: boolean;
  maskIDR: (val: number) => string;
  maskCompactIDR: (val: number) => string;
  transactions?: Transaction[];
  members?: CoupleMember[];
  language?: "id" | "en";
}

export function DashboardPartnerCompare({
  partnerBreakdowns,
  totalIncome,
  totalExpenses,
  currentUserId,
  isActiveTab = false,
  maskIDR,
  maskCompactIDR,
  transactions,
  members,
  language = "id",
}: DashboardPartnerCompareProps) {
  return (
    <NeoCard
      className={
        isActiveTab
          ? "p-4 sm:p-6 ring-4 ring-d2-butter"
          : "p-4 sm:p-6"
      }
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 sm:mb-5">
        <div>
          <h2 className="font-display text-lg sm:text-xl font-black text-d2-dark">
            {language === "en" ? "Partner Financial Comparison" : "Perbandingan Keuangan Pasangan"}
          </h2>
          <p className="text-xs font-bold text-d2-muted">
            {language === "en"
              ? "Transparent breakdown of who pays and who earns"
              : "Transparan melihat siapa yang bayar dan siapa yang menghasilkan"}
          </p>
        </div>
        <span className="inline-flex self-start sm:self-auto items-center gap-1.5 rounded-full bg-d2-mint border-2 border-d2-dark px-3 py-1 text-[11px] sm:text-xs font-black text-d2-dark shadow-neo-sm shrink-0">
          <HeartHandshake size={14} />
          <span>Transparan &amp; Real-Time</span>
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {partnerBreakdowns.map((p) => {
          const expenseSharePercent =
            totalExpenses > 0
              ? Math.round((p.expensePaid / totalExpenses) * 100)
              : 0;
          const incomeSharePercent =
            totalIncome > 0
              ? Math.round((p.incomePaid / totalIncome) * 100)
              : 0;

          return (
            <div
              key={p.userId}
              className="rounded-2xl sm:rounded-3xl border-[2.5px] border-d2-dark bg-d2-cream p-3.5 sm:p-5 space-y-3.5 sm:space-y-4 shadow-neo-sm min-w-0"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                  <PartnerAvatar
                    profile={{
                      full_name: p.fullName,
                      avatar_color: p.avatarColor,
                      avatar_emoji: p.avatarEmoji,
                    }}
                    size="md"
                  />
                  <div className="min-w-0">
                    <p className="font-display text-sm sm:text-base font-black text-d2-dark truncate">
                      {p.fullName}
                      {p.userId === currentUserId && " (Kamu)"}
                    </p>
                    <p className="text-[11px] sm:text-xs font-bold text-d2-muted capitalize truncate">
                      {p.role} • Bayar {p.transactionsPaidCount}x • Catat {p.transactionsLoggedCount}x
                    </p>
                  </div>
                </div>
                <span
                  className={`rounded-full border-2 border-d2-dark px-2.5 py-1 text-[11px] sm:text-xs font-black shrink-0 ${
                    p.netCashFlow >= 0 ? "bg-d2-mint" : "bg-d2-coral-light"
                  }`}
                >
                  Net: {maskCompactIDR(p.netCashFlow)}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {[
                  {
                    label: "Pemasukan",
                    amount: maskIDR(p.incomePaid),
                    sub: `${incomeSharePercent}% dari total cuan`,
                    bg: "bg-d2-mint",
                    fullWidth: false,
                  },
                  {
                    label: "Pengeluaran",
                    amount: maskIDR(p.expensePaid),
                    sub: `${expenseSharePercent}% dari total jajan`,
                    bg: "bg-d2-coral-card",
                    fullWidth: false,
                  },
                  {
                    label: "Selisih (Net)",
                    amount: maskIDR(p.netCashFlow),
                    sub: `Sisa cuan ${p.fullName.split(" ")[0]}`,
                    bg: "bg-d2-butter",
                    fullWidth: true,
                  },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className={`rounded-2xl border-2 border-d2-dark ${stat.bg} px-3.5 py-2.5 shadow-neo-sm min-w-0 ${
                      stat.fullWidth
                        ? "sm:col-span-2 flex items-center justify-between gap-2"
                        : "flex sm:block items-center justify-between gap-2"
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-[11px] font-extrabold uppercase text-d2-dark/80">
                        {stat.label}
                      </p>
                      <p
                        className={`text-[10px] font-bold text-d2-dark/75 ${
                          stat.fullWidth ? "" : "sm:hidden"
                        }`}
                      >
                        {stat.sub}
                      </p>
                    </div>
                    <p
                      className={`${
                        stat.fullWidth ? "" : "sm:mt-1"
                      } font-display text-sm sm:text-base font-black text-d2-dark tabular-nums whitespace-nowrap shrink-0`}
                    >
                      {stat.amount}
                    </p>
                    {!stat.fullWidth && (
                      <p className="hidden sm:block mt-0.5 text-[10px] font-bold text-d2-dark/75 truncate">
                        {stat.sub}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              <div>
                <div className="flex justify-between text-[11px] font-extrabold text-d2-dark mb-1">
                  <span>Porsi Pengeluaran</span>
                  <span>{expenseSharePercent}%</span>
                </div>
                <div className="h-3 w-full rounded-full border-2 border-d2-dark bg-white overflow-hidden">
                  <div
                    style={{
                      width: `${Math.min(100, expenseSharePercent)}%`,
                      backgroundColor: p.avatarColor,
                    }}
                    className="h-full rounded-full transition-all duration-500"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {transactions && members && members.length >= 2 && (
        <div className="pt-2">
          <CoupleReimbursementCard
            transactions={transactions}
            members={members}
            currentUserId={currentUserId}
            maskIDR={maskIDR}
            language={language}
          />
        </div>
      )}
    </NeoCard>
  );
}

"use client";

import React, { useState } from "react";
import Link from "next/link";
import { format, parseISO } from "date-fns";
import { Camera, Plus } from "lucide-react";
import { Category, CoupleMember, Transaction } from "@/types/database";
import { PartnerAvatar } from "@/components/ui/BrandLogo";
import { CapyNavIcon } from "@/components/ui/CapyNavIcon";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import {
  NeoCard,
  TransactionItemCard,
} from "@/components/ui/NeoDesignSystem";
import { useDesignTheme } from "@/hooks/useDesignTheme";

interface DashboardRecentTransactionsProps {
  transactions: Transaction[];
  members: CoupleMember[];
  categories: Category[];
  currentUserId?: string;
  maskIDR: (val: number) => string;
  onDeleteTransaction: (id: string) => void;
  onReactTransaction?: (id: string, emoji: string) => void;
  language?: "id" | "en";
  compact?: boolean;
}

export function DashboardRecentTransactions({
  transactions,
  members,
  categories,
  currentUserId,
  maskIDR,
  onDeleteTransaction,
  onReactTransaction,
  language = "id",
  compact = false,
}: DashboardRecentTransactionsProps) {
  const [txPartnerFilter, setTxPartnerFilter] = useState<string>("all");
  const { isCreso, isJoy } = useDesignTheme();

  const latestTransactions = transactions.slice(0, 10);

  if (compact) {
    if (isCreso || isJoy) {
      return (
        <div className="rounded-3xl border-[1.5px] border-[#0B0B0D]/15 bg-white p-4 sm:p-5 shadow-[0_6px_20px_rgba(11,11,13,0.05)]">
          <div className="flex items-center justify-between gap-3 mb-3">
            <h2 className="font-display text-base sm:text-lg font-black text-[#0B0B0D]">
              {language === "en" ? "Recent Activity" : "Transaksi Terbaru"}
            </h2>
            <Link
              href="/transactions"
              className="shrink-0 text-xs font-extrabold text-[#FF2B7A] hover:underline"
            >
              {language === "en" ? "See all →" : "Lihat semua →"}
            </Link>
          </div>
          {latestTransactions.length === 0 ? (
            <p className="text-sm font-semibold text-[#6B7280] py-2">
              Belum ada transaksi.
            </p>
          ) : (
            <div className="divide-y divide-black/6">
              {latestTransactions.slice(0, 4).map((tx) => (
                <Link
                  key={tx.id}
                  href="/transactions"
                  className="flex items-center gap-3 py-3 first:pt-1 last:pb-1 transition hover:bg-[#F8F9FB] -mx-2 px-2 rounded-2xl"
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#0B0B0D]/15 bg-[#F8F9FB]">
                    <CategoryIcon
                      iconName={tx.category?.icon || "Wallet"}
                      categoryName={tx.category?.name}
                      color={tx.category?.color}
                      size="sm"
                      className="h-full w-full border-0 shadow-none"
                    />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-extrabold text-[#0B0B0D]">
                      {tx.description}
                    </span>
                    <span className="block truncate text-[11px] font-semibold text-[#6B7280]">
                      {tx.category?.name || "Transaksi"} ·{" "}
                      {tx.payer_profile?.full_name?.split(" ")[0] || "Pasangan"}
                    </span>
                  </span>
                  <span
                    className={`shrink-0 font-display text-sm font-black tabular-nums ${
                      tx.type === "income"
                        ? "text-emerald-600"
                        : "text-[#0B0B0D]"
                    }`}
                  >
                    {tx.type === "income" ? "+" : "-"}
                    {maskIDR(Number(tx.amount))}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      );
    }

    return (
      <NeoCard className="space-y-3 !p-4 sm:!p-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-d2-coral-light"><CapyNavIcon kind="transactions" className="h-8 w-8" /></span>
            <h2 className="font-display text-lg font-black">Transaksi terbaru</h2>
          </div>
          <Link href="/transactions" className="shrink-0 text-xs font-black underline underline-offset-4">Lihat semua</Link>
        </div>
        {latestTransactions.length === 0 ? <p className="text-sm font-semibold text-d2-muted">Belum ada transaksi.</p> : latestTransactions.slice(0, 3).map(tx => (
          <Link key={tx.id} href="/transactions" className="flex items-center gap-3 rounded-2xl border-2 border-d2-dark/15 bg-d2-cream p-2.5 transition hover:border-d2-dark">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-d2-dark bg-white"><CategoryIcon iconName={tx.category?.icon || "Wallet"} categoryName={tx.category?.name} color={tx.category?.color} size="sm" className="h-full w-full border-0 shadow-none" /></span>
            <span className="min-w-0 flex-1"><span className="block truncate text-sm font-black">{tx.description}</span><span className="block truncate text-xs font-semibold text-d2-muted">{tx.category?.name || "Transaksi"} · {tx.payer_profile?.full_name?.split(" ")[0] || "Pasangan"}</span></span>
            <span className={`shrink-0 text-sm font-black ${tx.type === "income" ? "text-emerald-700" : "text-d2-dark"}`}>{tx.type === "income" ? "+" : "-"}{maskIDR(Number(tx.amount))}</span>
          </Link>
        ))}
      </NeoCard>
    );
  }

  // Group transactions by payer
  const transactionsByPartner: Record<string, Transaction[]> = {};
  members.forEach((m) => {
    transactionsByPartner[m.user_id] = transactions.filter(
      (tx) => tx.paid_by === m.user_id
    );
  });

  return (
    <NeoCard className="p-4 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg sm:text-xl font-black text-d2-dark">
            {language === "en" ? "Recent Couple Transactions" : "Transaksi Terbaru Pasangan"}
          </h2>
          <p className="hidden sm:block text-xs font-bold text-d2-muted">
            {language === "en"
              ? "Transparent view of who paid and who logged each expense"
              : "Transparan menampilkan siapa yang membayar (Dibayar oleh) dan siapa yang mencatat (Dicatat oleh)"}
          </p>
        </div>
        <div className="grid grid-cols-3 sm:flex sm:items-center gap-2 w-full sm:w-auto">
          <Link
            href="/transactions"
            className="inline-flex items-center justify-center rounded-xl border-2 border-d2-dark bg-d2-cream px-2 sm:px-3.5 py-2 text-[11px] sm:text-xs font-black text-d2-dark hover:bg-d2-butter transition-transform duration-75 active:scale-95 whitespace-nowrap text-center"
          >
            {language === "en" ? "All History" : "Semua"}
          </Link>
          <Link
            href="/transactions/new?scan=1"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-d2-dark bg-d2-mint px-2 sm:px-3.5 py-2 text-[11px] sm:text-xs font-black text-d2-dark shadow-neo-sm hover:bg-emerald-300 transition-transform duration-75 active:scale-95 whitespace-nowrap"
          >
            <Camera size={13} className="shrink-0" />
            <span>{language === "en" ? "Scan" : "Scan Struk"}</span>
          </Link>
          <Link
            href="/transactions/new"
            className="inline-flex items-center justify-center gap-1 rounded-xl border-2 border-d2-dark bg-d2-coral px-2 sm:px-3.5 py-2 text-[11px] sm:text-xs font-black text-white shadow-neo-sm hover:bg-d2-coral-dark transition-transform duration-75 active:scale-95 whitespace-nowrap"
          >
            <Plus size={13} strokeWidth={2.8} className="shrink-0" />
            <span>{language === "en" ? "Add" : "Tambah"}</span>
          </Link>
        </div>
      </div>

      <label className="flex items-center justify-between gap-3 border-b border-d2-dark/15 pb-3 text-sm font-semibold sm:hidden">
        {language === "en" ? "Show" : "Tampilkan"}
        <select value={txPartnerFilter} onChange={event => setTxPartnerFilter(event.target.value)}
          className="min-h-11 min-w-0 max-w-[65%] rounded-xl border border-d2-dark/30 bg-white px-2">
          <option value="all">{language === "en" ? "Both partners" : "Berdua"}</option>
          {members.map(member => <option key={member.user_id} value={member.user_id}>{member.profile?.full_name || "Partner"}</option>)}
          <option value="split_columns">{language === "en" ? "Group by partner" : "Kelompok per pasangan"}</option>
        </select>
      </label>
      <div className="hidden sm:flex sm:flex-row sm:flex-wrap sm:items-center gap-2 border-b-2 border-d2-dark/10 pb-3">
        <span className="text-[11px] font-black text-d2-muted uppercase tracking-wider shrink-0">
          {language === "en" ? "View:" : "Tampilan:"}
        </span>
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setTxPartnerFilter("split_columns")}
            className={`rounded-xl border-2 border-d2-dark px-2.5 sm:px-3 py-1 sm:py-1.5 text-[11px] sm:text-xs font-black whitespace-nowrap transition-transform duration-75 active:scale-95 ${
              txPartnerFilter === "split_columns"
                ? "bg-d2-butter text-d2-dark shadow-neo-sm"
                : "bg-white text-d2-dark hover:bg-d2-cream"
            }`}
          >
            👥 {language === "en" ? "Two Columns" : "Dua Kolom"}
          </button>
          <button
            type="button"
            onClick={() => setTxPartnerFilter("all")}
            className={`rounded-xl border-2 border-d2-dark px-2.5 sm:px-3 py-1 sm:py-1.5 text-[11px] sm:text-xs font-black whitespace-nowrap transition-transform duration-75 active:scale-95 ${
              txPartnerFilter === "all"
                ? "bg-d2-dark text-white shadow-neo-sm"
                : "bg-white text-d2-dark hover:bg-d2-cream"
            }`}
          >
            {language === "en" ? "Combined" : "Gabung"}
          </button>
          {members.map((m) => (
            <button
              key={m.user_id}
              type="button"
              onClick={() => setTxPartnerFilter(m.user_id)}
              className={`rounded-xl border-2 border-d2-dark px-2.5 sm:px-3 py-1 sm:py-1.5 text-[11px] sm:text-xs font-black whitespace-nowrap transition-transform duration-75 active:scale-95 ${
                txPartnerFilter === m.user_id
                  ? "bg-d2-mint text-d2-dark shadow-neo-sm"
                  : "bg-white text-d2-dark hover:bg-d2-cream"
              }`}
            >
              {m.profile?.full_name.split(" ")[0]} Saja
            </button>
          ))}
        </div>
      </div>

      {latestTransactions.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-d2-dark/30 bg-d2-cream p-10 text-center">
          <p className="font-display text-lg font-black text-d2-dark">
            Belum ada catatan transaksi di ruang ini
          </p>
          <p className="mt-1 text-xs font-bold text-d2-muted">
            Mulai catat jajan berdua atau pemasukan bersama pasangan sekarang!
          </p>
          <div className="mt-4 flex items-center justify-center gap-3">
            <Link
              href="/transactions/new"
              className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-d2-dark bg-d2-coral px-4 py-2.5 text-xs font-black text-white shadow-neo-sm"
            >
              <Plus size={15} />
              <span>Catat Transaksi Pertama</span>
            </Link>
            <Link
              href="/transactions/new?scan=1"
              className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-d2-dark bg-d2-mint px-4 py-2.5 text-xs font-black text-d2-dark shadow-neo-sm"
            >
              <Camera size={15} />
              <span>Scan Bukti Transfer</span>
            </Link>
          </div>
        </div>
      ) : txPartnerFilter === "split_columns" ? (
        /* TWO SEPARATE COLUMNS: JODI vs MELA */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {members.map((m) => {
            const partnerTxs = (transactionsByPartner[m.user_id] || []).slice(0, 5);
            const totalPartnerSpent = (
              transactionsByPartner[m.user_id] || []
            )
              .filter((t) => t.type === "expense")
              .reduce((sum, t) => sum + t.amount, 0);
            const totalPartnerIncome = (
              transactionsByPartner[m.user_id] || []
            )
              .filter((t) => t.type === "income")
              .reduce((sum, t) => sum + t.amount, 0);

            return (
              <div
                key={m.user_id}
                className="rounded-2xl border-2 border-d2-dark bg-d2-cream/60 p-3 sm:p-4 space-y-3"
              >
                <div className="flex items-center justify-between pb-2 border-b-2 border-d2-dark/15">
                  <div className="flex items-center gap-2">
                    <PartnerAvatar
                      profile={{
                        full_name: m.profile?.full_name || "Partner",
                        avatar_color: m.profile?.avatar_color || "#A3C9A8",
                        avatar_emoji: m.profile?.avatar_emoji || "capy:box1",
                      }}
                      size="sm"
                    />
                    <div>
                      <h3 className="font-display text-sm font-black text-d2-dark">
                        {m.profile?.full_name}
                        {m.user_id === currentUserId && " (Kamu)"}
                      </h3>
                      <p className="text-[10px] font-bold text-d2-muted">
                        {transactionsByPartner[m.user_id]?.length || 0} transaksi
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] font-black text-d2-coral-dark">
                      -{maskIDR(totalPartnerSpent)}
                    </p>
                    {totalPartnerIncome > 0 && (
                      <p className="text-[10px] font-extrabold text-emerald-600">
                        +{maskIDR(totalPartnerIncome)}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-2.5">
                  {partnerTxs.length === 0 ? (
                    <p className="text-xs font-bold text-d2-muted py-4 text-center">
                      Belum ada transaksi yang dibayar oleh {m.profile?.full_name.split(" ")[0]}
                    </p>
                  ) : (
                    partnerTxs.map((tx) => {
                      const cat = categories.find((c) => c.id === tx.category_id);
                      const paidByMember = members.find(
                        (mem) => mem.user_id === tx.paid_by
                      )?.profile;
                      const createdByMember = members.find(
                        (mem) => mem.user_id === tx.created_by
                      )?.profile;

                      return (
                        <TransactionItemCard
                          key={tx.id}
                          id={tx.id}
                          description={tx.description || cat?.name || "Transaksi"}
                          amountFormatted={`${
                            tx.type === "income" ? "+" : "-"
                          }${maskIDR(tx.amount)}`}
                          type={tx.type}
                          scope={tx.scope || "shared"}
                          walletName={tx.wallet_name}
                          categoryName={cat?.name || "Lainnya"}
                          categoryIcon={cat?.icon}
                          categoryColor={cat?.color}
                          occurredOnFormatted={format(
                            parseISO(tx.occurred_on),
                            "dd MMM yyyy"
                          )}
                          paidByName={
                            paidByMember?.full_name.split(" ")[0] || "Partner"
                          }
                          paidByEmoji={paidByMember?.avatar_emoji}
                          createdByName={
                            createdByMember?.full_name.split(" ")[0] || "Partner"
                          }
                          reactions={tx.reactions}
                          onReact={
                            onReactTransaction
                              ? (emoji) => onReactTransaction(tx.id, emoji)
                              : undefined
                          }
                          currentUserId={currentUserId}
                          onDelete={onDeleteTransaction}
                          compact
                        />
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* SINGLE COMBINED OR SINGLE FILTERED LIST */
        <div className="sm:space-y-3">
          {txPartnerFilter !== "all" && !transactionsByPartner[txPartnerFilter]?.length && (
            <p className="py-3 text-sm text-d2-muted">{language === "en" ? "No transactions for this partner." : "Belum ada transaksi untuk pasangan ini."}</p>
          )}
          {(txPartnerFilter === "all"
            ? latestTransactions
            : (transactionsByPartner[txPartnerFilter] || []).slice(0, 8)
          ).map((tx) => {
            const cat = categories.find((c) => c.id === tx.category_id);
            const paidByMember = members.find(
              (m) => m.user_id === tx.paid_by
            )?.profile;
            const createdByMember = members.find(
              (m) => m.user_id === tx.created_by
            )?.profile;

            return (
              <TransactionItemCard
                key={tx.id}
                id={tx.id}
                description={tx.description || cat?.name || "Transaksi"}
                amountFormatted={`${
                  tx.type === "income" ? "+" : "-"
                }${maskIDR(tx.amount)}`}
                type={tx.type}
                scope={tx.scope || "shared"}
                categoryName={cat?.name || "Lainnya"}
                walletName={tx.wallet_name}
                categoryIcon={cat?.icon}
                categoryColor={cat?.color}
                occurredOnFormatted={format(
                  parseISO(tx.occurred_on),
                  "dd MMM yyyy"
                )}
                paidByName={
                  paidByMember?.full_name.split(" ")[0] || "Partner"
                }
                paidByEmoji={paidByMember?.avatar_emoji}
                createdByName={
                  createdByMember?.full_name.split(" ")[0] || "Partner"
                }
                reactions={tx.reactions}
                onReact={
                  onReactTransaction
                    ? (emoji) => onReactTransaction(tx.id, emoji)
                    : undefined
                }
                currentUserId={currentUserId}
                onDelete={onDeleteTransaction}
              />
            );
          })}
        </div>
      )}
    </NeoCard>
  );
}


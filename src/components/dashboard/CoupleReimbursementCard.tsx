"use client";

import React, { useMemo, useState } from "react";
import { Check, Copy, Sparkles } from "lucide-react";
import { CoupleMember, Transaction } from "@/types/database";
import { CapyAnimatedSticker, PartnerAvatar } from "@/components/ui/BrandLogo";
import { formatIDR } from "@/utils/currency";

interface CoupleReimbursementCardProps {
  transactions: Transaction[];
  members: CoupleMember[];
  currentUserId?: string;
  maskIDR?: (val: number) => string;
  language?: "id" | "en";
}

export function CoupleReimbursementCard({
  transactions,
  members,
  currentUserId,
  maskIDR = formatIDR,
  language = "id",
}: CoupleReimbursementCardProps) {
  const [copied, setCopied] = useState(false);
  const [isSettledModalOpen, setIsSettledModalOpen] = useState(false);

  // Take the first two distinct active members (the couple)
  const coupleMembers = useMemo(() => {
    const map = new Map<string, CoupleMember>();
    members.forEach((m) => {
      if (m && m.user_id && !map.has(m.user_id)) {
        map.set(m.user_id, m);
      }
    });
    return Array.from(map.values()).slice(0, 2);
  }, [members]);

  const memberA = coupleMembers[0];
  const memberB = coupleMembers[1];

  // Calculate shared expenses paid by each partner
  const { totalSharedExpenses, paidByA, paidByB, settlement } = useMemo(() => {
    let aExpense = 0;
    let bExpense = 0;

    transactions.forEach((tx) => {
      // Only count expense transactions with scope 'shared' (or default undefined)
      if (tx.type === "expense" && tx.scope !== "personal") {
        const amt = Math.round(Number(tx.amount) || 0);
        if (memberA && tx.paid_by === memberA.user_id) {
          aExpense += amt;
        } else if (memberB && tx.paid_by === memberB.user_id) {
          bExpense += amt;
        }
      }
    });

    const total = aExpense + bExpense;
    const half = Math.round(total / 2);

    let debtor: CoupleMember | null = null;
    let creditor: CoupleMember | null = null;
    let transferAmount = 0;

    if (memberA && memberB) {
      if (aExpense > bExpense) {
        creditor = memberA;
        debtor = memberB;
        transferAmount = Math.round((aExpense - bExpense) / 2);
      } else if (bExpense > aExpense) {
        creditor = memberB;
        debtor = memberA;
        transferAmount = Math.round((bExpense - aExpense) / 2);
      }
    }

    return {
      totalSharedExpenses: total,
      paidByA: aExpense,
      paidByB: bExpense,
      settlement: {
        isBalanced: transferAmount === 0,
        debtor,
        creditor,
        transferAmount,
        fairSharePerPerson: half,
      },
    };
  }, [transactions, memberA, memberB]);

  const handleCopyNote = () => {
    if (!settlement.creditor || !settlement.debtor) return;
    const text = `ðŸ¦« Catatan Reimburse Couple Tracker:
${settlement.debtor.profile?.full_name.split(" ")[0]} âž¡ï¸ ${settlement.creditor.profile?.full_name.split(" ")[0]}
Jumlah Talangan: ${formatIDR(settlement.transferAmount)}
(Kas Bersama: Total ${formatIDR(totalSharedExpenses)}, bagi 2 masing-masing ${formatIDR(settlement.fairSharePerPerson)}) âœ¨`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  if (coupleMembers.length < 2) {
    return null;
  }

  const nameA = memberA?.profile?.full_name.split(" ")[0] || "Partner 1";
  const nameB = memberB?.profile?.full_name.split(" ")[0] || "Partner 2";
  const creditorName = settlement.creditor?.profile?.full_name.split(" ")[0] || "";
  const debtorName = settlement.debtor?.profile?.full_name.split(" ")[0] || "";
  const isMeDebtor = settlement.debtor?.user_id === currentUserId;
  const isMeCreditor = settlement.creditor?.user_id === currentUserId;

  return (
    <div className="rounded-3xl border-[2.5px] border-d2-dark bg-[#FFFDF7] p-4 sm:p-6 shadow-neo space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b-2 border-d2-dark/10 pb-3.5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl border-2 border-d2-dark bg-d2-butter shadow-neo-sm text-lg shrink-0">
            âš–ï¸
          </span>
          <div>
            <h3 className="font-display text-base sm:text-lg font-black text-d2-dark flex flex-wrap items-center gap-2">
              <span>{language === "en" ? "Split Bill & Reimbursement" : "Kalkulator Talangan Pasangan"}</span>
              <span className="rounded-full bg-d2-mint border border-d2-dark px-2.5 py-0.5 text-[10px] font-black uppercase whitespace-nowrap shrink-0">
                Bagi 50:50
              </span>
            </h3>
            <p className="text-xs font-bold text-d2-muted">
              {language === "en"
                ? "Automatic calculation of shared expenses to keep things 100% fair"
                : "Hitung otomatis pengeluaran bersama agar kalian berdua impas & adil"}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 w-full sm:w-auto">
          {!settlement.isBalanced && (
            <button
              type="button"
              onClick={handleCopyNote}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-d2-dark bg-white px-3 py-2 sm:py-1.5 text-xs font-black text-d2-dark shadow-neo-sm hover:bg-d2-cream transition-transform duration-75 active:scale-95 whitespace-nowrap"
            >
              {copied ? (
                <>
                  <Check size={14} className="text-emerald-600 shrink-0" />
                  <span>Tersalin!</span>
                </>
              ) : (
                <>
                  <Copy size={14} className="shrink-0" />
                  <span>Salin Info</span>
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsSettledModalOpen(true)}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-d2-dark bg-d2-butter px-3 py-2 sm:py-1.5 text-xs font-black text-d2-dark shadow-neo-sm hover:bg-d2-butter-warm transition-transform duration-75 active:scale-95 whitespace-nowrap ${
              settlement.isBalanced ? "col-span-2" : ""
            }`}
          >
            <Sparkles size={14} className="shrink-0" />
            <span>Tandai Impas</span>
          </button>
        </div>
      </div>

      {/* Main Breakdown Section */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        {/* Left: Summary Cards for A and B */}
        <div className="md:col-span-7 grid grid-cols-2 gap-2.5 sm:gap-3">
          <div className="rounded-2xl border-2 border-d2-dark bg-white p-3 sm:p-3.5 space-y-1 shadow-neo-sm">
            <div className="flex items-center gap-2">
              <PartnerAvatar profile={memberA.profile} size="sm" />
              <span className="font-display text-xs sm:text-sm font-black text-d2-dark truncate">
                {nameA}
              </span>
            </div>
            <p className="text-[11px] font-bold text-d2-muted">Talangan Kas Bersama:</p>
            <p className="font-display text-sm sm:text-base font-black text-d2-dark tabular-nums whitespace-nowrap">
              {maskIDR(paidByA)}
            </p>
          </div>

          <div className="rounded-2xl border-2 border-d2-dark bg-white p-3 sm:p-3.5 space-y-1 shadow-neo-sm">
            <div className="flex items-center gap-2">
              <PartnerAvatar profile={memberB.profile} size="sm" />
              <span className="font-display text-xs sm:text-sm font-black text-d2-dark truncate">
                {nameB}
              </span>
            </div>
            <p className="text-[11px] font-bold text-d2-muted">Talangan Kas Bersama:</p>
            <p className="font-display text-sm sm:text-base font-black text-d2-dark tabular-nums whitespace-nowrap">
              {maskIDR(paidByB)}
            </p>
          </div>
        </div>

        {/* Right: Settlement Action Box */}
        <div className="md:col-span-5">
          {settlement.isBalanced ? (
            <div className="rounded-2xl border-2 border-d2-dark bg-d2-mint p-3.5 sm:p-4 text-center space-y-1 shadow-neo-sm">
              <p className="text-lg">ðŸ¦«ðŸŽ‰</p>
              <p className="font-display text-xs sm:text-sm font-black text-d2-dark">
                Kas Bersama 100% Seimbang!
              </p>
              <p className="text-[11px] font-bold text-d2-dark/80">
                Kalian berdua mengeluarkan uang bersama dalam porsi yang sama persis. Tidak ada yang perlu reimburse!
              </p>
            </div>
          ) : (
            <div className="rounded-2xl border-2 border-d2-dark bg-d2-lavender p-3.5 sm:p-4 space-y-2 shadow-neo-sm">
              <div className="flex items-center justify-between gap-1">
                <span className="text-[10px] font-black uppercase tracking-wider text-d2-dark/80">
                  {isMeDebtor
                    ? "Kamu Perlu Transfer:"
                    : isMeCreditor
                    ? "Kamu Berhak Menerima:"
                    : "Perhitungan Reimburse:"}
                </span>
                <span className="rounded-full bg-white border border-d2-dark px-2 py-0.5 text-[10px] font-black">
                  Impas 50:50
                </span>
              </div>

              <div className="flex items-baseline justify-between gap-2">
                <span className="font-display text-base sm:text-lg font-black text-d2-dark">
                  {maskIDR(settlement.transferAmount)}
                </span>
                <span className="text-xs font-black text-d2-dark">
                  {debtorName} âž¡ï¸ {creditorName}
                </span>
              </div>

              <p className="text-[11px] font-bold text-d2-dark/80 leading-snug">
                {isMeDebtor ? (
                  <>
                    Kamu baru bayar {maskIDR(paidByB < paidByA ? paidByB : paidByA)}, yuk transfer{" "}
                    <strong>{maskIDR(settlement.transferAmount)}</strong> ke {creditorName}!
                  </>
                ) : isMeCreditor ? (
                  <>
                    Kamu sudah nalangin lebih banyak! {debtorName} akan transfer{" "}
                    <strong>{maskIDR(settlement.transferAmount)}</strong> ke kamu.
                  </>
                ) : (
                  <>
                    {debtorName} perlu transfer {maskIDR(settlement.transferAmount)} ke {creditorName} agar
                    masing-masing impas menanggung {maskIDR(settlement.fairSharePerPerson)}.
                  </>
                )}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Info footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-d2-muted pt-1">
        <span>
          ðŸ’¡ Total pengeluaran bersama bulan ini: <strong>{maskIDR(totalSharedExpenses)}</strong> (Porsi adil berdua: {maskIDR(settlement.fairSharePerPerson)} / orang)
        </span>
        <span className="text-d2-dark font-extrabold">
          ðŸ”’ Transaksi pribadi tidak dihitung dalam split bill ini.
        </span>
      </div>

      {/* Celebration Modal when clicked "Tandai Impas" */}
      {isSettledModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-d2-dark/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-sm rounded-3xl border-[2.5px] border-d2-dark bg-[#FFFDF7] p-6 shadow-neo-lg text-center space-y-4">
            <div className="mx-auto flex justify-center">
              <CapyAnimatedSticker
                variant="float"
                size="lg"
                interactive={true}
                bubbleText="Capy senang kas kalian adil! ðŸ¦«ðŸ¥‚"
                showBubble={true}
              />
            </div>
            <div>
              <h4 className="font-display text-lg font-black text-d2-dark">
                Tos Berdua! Kas Impas! ðŸŽ‰
              </h4>
              <p className="mt-1 text-xs font-bold text-d2-muted leading-relaxed">
                Talangan pengeluaran bersama sudah dicatat seimbang. Hubungan makin harmonis dan cuan makin berkah!
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsSettledModalOpen(false)}
              className="w-full rounded-2xl border-2 border-d2-dark bg-d2-butter py-3 font-display text-sm font-black text-d2-dark shadow-neo-sm hover:bg-d2-butter-warm transition"
            >
              Mantap, Tutup!
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

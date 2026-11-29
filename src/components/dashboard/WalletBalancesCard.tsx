"use client";

import React, { useEffect, useMemo, useState } from "react";
import { ArrowRightLeft, Plus, Trash2, Wallet, X } from "lucide-react";
import { Transaction } from "@/types/database";
import { NeoCard } from "@/components/ui/NeoDesignSystem";
import { formatIDRInputDisplay, parseIDRInput } from "@/utils/currency";

// shortcut: opening balances & inter-wallet transfers are stored per-device in localStorage; upgrade to a Supabase table if multi-device wallet balance sync is needed.
const TRANSFERS_KEY = "melodi_wallet_transfers_v1";
const OPENING_BALANCES_KEY = "melodi_wallet_opening_v1";

const DEFAULT_WALLETS = [
  "Cash",
  "BCA",
  "Bank Jago",
  "Mandiri",
  "GoPay",
  "OVO",
  "DANA",
  "ShopeePay",
];

interface WalletTransfer {
  id: string;
  fromWallet: string;
  toWallet: string;
  amount: number;
  note?: string;
  createdAt: string;
}

interface WalletBalancesCardProps {
  transactions: Transaction[];
  maskIDR: (val: number) => string;
}

export function WalletBalancesCard({
  transactions,
  maskIDR,
}: WalletBalancesCardProps) {
  const [transfers, setTransfers] = useState<WalletTransfer[]>([]);
  const [openingBalances, setOpeningBalances] = useState<
    Record<string, number>
  >({});

  const [isTransferOpen, setIsTransferOpen] = useState(false);
  const [fromWallet, setFromWallet] = useState("BCA");
  const [toWallet, setToWallet] = useState("GoPay");
  const [transferDisplay, setTransferDisplay] = useState("");
  const [transferNote, setTransferNote] = useState("");

  const [editingOpeningWallet, setEditingOpeningWallet] = useState<
    string | null
  >(null);
  const [openingDisplay, setOpeningDisplay] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const rawT = localStorage.getItem(TRANSFERS_KEY);
      if (rawT) {
        const parsed = JSON.parse(rawT);
        if (Array.isArray(parsed)) setTransfers(parsed);
      }
      const rawO = localStorage.getItem(OPENING_BALANCES_KEY);
      if (rawO) {
        const parsed = JSON.parse(rawO);
        if (parsed && typeof parsed === "object") setOpeningBalances(parsed);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const saveTransfers = (next: WalletTransfer[]) => {
    setTransfers(next);
    try {
      localStorage.setItem(TRANSFERS_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  };

  const saveOpeningBalances = (next: Record<string, number>) => {
    setOpeningBalances(next);
    try {
      localStorage.setItem(OPENING_BALANCES_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  };

  const walletList = useMemo(() => {
    const names = new Set<string>(DEFAULT_WALLETS);
    for (const tx of transactions) {
      if (tx.wallet_name?.trim()) names.add(tx.wallet_name.trim());
    }
    for (const tr of transfers) {
      names.add(tr.fromWallet);
      names.add(tr.toWallet);
    }
    for (const k of Object.keys(openingBalances)) {
      names.add(k);
    }
    return Array.from(names);
  }, [transactions, transfers, openingBalances]);

  const walletBalances = useMemo(() => {
    const map = new Map<string, { balance: number; txCount: number }>();
    for (const name of walletList) {
      map.set(name, { balance: openingBalances[name] || 0, txCount: 0 });
    }

    for (const tx of transactions) {
      const w = tx.wallet_name?.trim() || "Cash";
      const cur = map.get(w) || { balance: 0, txCount: 0 };
      const amt = Math.round(Number(tx.amount) || 0);
      cur.balance += tx.type === "income" ? amt : -amt;
      cur.txCount += 1;
      map.set(w, cur);
    }

    for (const tr of transfers) {
      const from = map.get(tr.fromWallet) || { balance: 0, txCount: 0 };
      from.balance -= tr.amount;
      map.set(tr.fromWallet, from);

      const to = map.get(tr.toWallet) || { balance: 0, txCount: 0 };
      to.balance += tr.amount;
      map.set(tr.toWallet, to);
    }

    return Array.from(map.entries())
      .map(([name, info]) => ({ name, ...info }))
      .filter(
        (w) =>
          w.balance !== 0 ||
          w.txCount > 0 ||
          ["Cash", "BCA", "Bank Jago", "GoPay"].includes(w.name)
      )
      .sort((a, b) => Math.abs(b.balance) - Math.abs(a.balance));
  }, [walletList, transactions, transfers, openingBalances]);

  const handleAddTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseIDRInput(transferDisplay);
    if (amount <= 0 || fromWallet === toWallet) return;
    const item: WalletTransfer = {
      id: `tr-${Date.now()}`,
      fromWallet,
      toWallet,
      amount,
      note: transferNote.trim() || undefined,
      createdAt: new Date().toISOString(),
    };
    saveTransfers([item, ...transfers]);
    setTransferDisplay("");
    setTransferNote("");
    setIsTransferOpen(false);
  };

  const handleSaveOpening = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOpeningWallet) return;
    const amt = parseIDRInput(openingDisplay);
    saveOpeningBalances({ ...openingBalances, [editingOpeningWallet]: amt });
    setEditingOpeningWallet(null);
    setOpeningDisplay("");
  };

  return (
    <NeoCard className="p-4 sm:p-6 space-y-3.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-2xl border-2 border-d2-dark bg-d2-butter shadow-neo-sm">
            <Wallet size={17} />
          </span>
          <div className="min-w-0">
            <h2 className="font-display text-base sm:text-lg font-black text-d2-dark leading-tight">
              Saldo Per Dompet
            </h2>
            <p className="text-[11px] font-bold text-d2-muted truncate">
              Tap dompet untuk atur saldo awal • Transfer anti dobel
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsTransferOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-full border-2 border-d2-dark bg-d2-mint px-3 py-1.5 text-[11px] sm:text-xs font-black text-d2-dark shadow-neo-sm active:scale-95 transition-transform duration-75 shrink-0 whitespace-nowrap"
        >
          <ArrowRightLeft size={13} strokeWidth={2.8} />
          <span>Transfer</span>
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {walletBalances.map((w) => (
          <button
            key={w.name}
            type="button"
            onClick={() => {
              setEditingOpeningWallet(w.name);
              const cur = openingBalances[w.name] || 0;
              setOpeningDisplay(cur > 0 ? formatIDRInputDisplay(cur) : "");
            }}
            className="rounded-2xl border-2 border-d2-dark bg-d2-cream p-2.5 sm:p-3 text-left shadow-neo-sm active:scale-95 transition-transform duration-75"
          >
            <div className="flex items-center justify-between gap-1">
              <span className="text-[11px] font-black text-d2-dark truncate">
                {w.name}
              </span>
              <Plus size={11} className="text-d2-muted shrink-0" />
            </div>
            <p
              className={`mt-1 font-display text-xs sm:text-sm font-black tabular-nums truncate ${
                w.balance < 0 ? "text-[#D9383A]" : "text-d2-dark"
              }`}
            >
              {maskIDR(w.balance)}
            </p>
          </button>
        ))}
      </div>

      {transfers.length > 0 && (
        <div className="space-y-1.5 pt-1 border-t border-d2-dark/15">
          <p className="text-[10px] font-black uppercase tracking-wider text-d2-muted">
            Riwayat Transfer Antar Dompet ({transfers.length})
          </p>
          <div className="space-y-1.5">
            {transfers.slice(0, 3).map((tr) => (
              <div
                key={tr.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-d2-dark/25 bg-white px-2.5 py-1.5 text-[11px]"
              >
                <div className="min-w-0">
                  <p className="font-black text-d2-dark truncate">
                    {tr.fromWallet} → {tr.toWallet}
                    {tr.note ? ` • ${tr.note}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-black text-d2-dark tabular-nums">
                    {maskIDR(tr.amount)}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      saveTransfers(transfers.filter((x) => x.id !== tr.id))
                    }
                    aria-label="Hapus transfer"
                    className="text-d2-muted hover:text-[#D9383A]"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Transfer Modal */}
      {isTransferOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-d2-dark/65 p-3.5">
          <div className="w-full max-w-sm rounded-3xl border-[2.5px] border-d2-dark bg-d2-cream p-4 sm:p-5 shadow-neo-lg space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-black text-d2-dark">
                Transfer Antar Dompet
              </h3>
              <button
                type="button"
                onClick={() => setIsTransferOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-xl border-2 border-d2-dark bg-white text-d2-dark shrink-0"
              >
                <X size={15} />
              </button>
            </div>
            <p className="text-[11px] font-bold text-d2-muted">
              Pindahkan saldo antar rekening/e-wallet tanpa dihitung sebagai
              pengeluaran baru.
            </p>
            <form onSubmit={handleAddTransfer} className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-black uppercase text-d2-muted mb-1">
                    Dari Dompet
                  </label>
                  <select
                    value={fromWallet}
                    onChange={(e) => setFromWallet(e.target.value)}
                    className="w-full rounded-xl border-2 border-d2-dark bg-white px-2.5 py-2 text-xs font-black text-d2-dark"
                  >
                    {walletList.map((w) => (
                      <option key={w} value={w}>
                        {w}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase text-d2-muted mb-1">
                    Ke Dompet
                  </label>
                  <select
                    value={toWallet}
                    onChange={(e) => setToWallet(e.target.value)}
                    className="w-full rounded-xl border-2 border-d2-dark bg-white px-2.5 py-2 text-xs font-black text-d2-dark"
                  >
                    {walletList.map((w) => (
                      <option key={w} value={w}>
                        {w}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase text-d2-muted mb-1">
                  Nominal Transfer (IDR)
                </label>
                <div className="flex items-center rounded-xl border-2 border-d2-dark bg-white px-3 py-2">
                  <span className="text-xs font-black mr-1.5">Rp</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    required
                    placeholder="500.000"
                    value={transferDisplay}
                    onChange={(e) => {
                      const num = parseIDRInput(e.target.value);
                      setTransferDisplay(
                        num > 0 ? formatIDRInputDisplay(num) : ""
                      );
                    }}
                    className="w-full bg-transparent text-sm font-black text-d2-dark focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase text-d2-muted mb-1">
                  Catatan (Opsional)
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Top-up GoPay"
                  value={transferNote}
                  onChange={(e) => setTransferNote(e.target.value)}
                  className="w-full rounded-xl border-2 border-d2-dark bg-white px-3 py-2 text-xs font-bold text-d2-dark focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsTransferOpen(false)}
                  className="rounded-xl border-2 border-d2-dark bg-white py-2.5 text-xs font-black text-d2-dark"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={fromWallet === toWallet}
                  className="rounded-xl border-2 border-d2-dark bg-d2-mint py-2.5 text-xs font-black text-d2-dark shadow-neo-sm disabled:opacity-40"
                >
                  Simpan Transfer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Opening Balance Modal */}
      {editingOpeningWallet && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-d2-dark/65 p-3.5">
          <div className="w-full max-w-xs rounded-3xl border-[2.5px] border-d2-dark bg-d2-cream p-4 sm:p-5 shadow-neo-lg space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-sm sm:text-base font-black text-d2-dark">
                Saldo Awal {editingOpeningWallet}
              </h3>
              <button
                type="button"
                onClick={() => setEditingOpeningWallet(null)}
                className="flex h-7 w-7 items-center justify-center rounded-xl border-2 border-d2-dark bg-white text-d2-dark"
              >
                <X size={14} />
              </button>
            </div>
            <form onSubmit={handleSaveOpening} className="space-y-3">
              <div className="flex items-center rounded-xl border-2 border-d2-dark bg-white px-3 py-2">
                <span className="text-xs font-black mr-1.5">Rp</span>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="0"
                  value={openingDisplay}
                  onChange={(e) => {
                    const num = parseIDRInput(e.target.value);
                    setOpeningDisplay(num > 0 ? formatIDRInputDisplay(num) : "");
                  }}
                  className="w-full bg-transparent text-sm font-black text-d2-dark focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setEditingOpeningWallet(null)}
                  className="rounded-xl border-2 border-d2-dark bg-white py-2 text-xs font-black text-d2-dark"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-xl border-2 border-d2-dark bg-d2-butter py-2 text-xs font-black text-d2-dark shadow-neo-sm"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </NeoCard>
  );
}

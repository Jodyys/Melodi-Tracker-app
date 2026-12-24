"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { format, getDaysInMonth } from "date-fns";
import { Camera, Eye, EyeOff, Plus, RefreshCw, ScanLine } from "lucide-react";
import { useCoupleWorkspace } from "@/hooks/useCoupleWorkspace";
import { filterTransactionsByMonth } from "@/utils/analytics";
import { formatIDR } from "@/utils/currency";
import { cn } from "@/utils/cn";

export default function MelodiHomeWidgetPage() {
  const {
    profile,
    couple,
    transactions,
    budgets,
    isLoading,
    isRefreshing,
    refreshAll,
    isPrivacyMode,
    togglePrivacyMode,
  } = useCoupleWorkspace();
  const [widgetPhoto, setWidgetPhoto] = useState<string | null>(null);

  useEffect(() => {
    const readPhoto = () => {
      try {
        setWidgetPhoto(localStorage.getItem("melodi_widget_photo_preview_v1"));
      } catch {
        setWidgetPhoto(null);
      }
    };
    readPhoto();
    window.addEventListener("storage", readPhoto);
    return () => window.removeEventListener("storage", readPhoto);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (!document.hidden) void refreshAll();
    }, 5 * 60 * 1000);
    return () => window.clearInterval(timer);
  }, [refreshAll]);

  const now = new Date();
  const todayStr = format(now, "yyyy-MM-dd");
  const currentMonth = format(now, "yyyy-MM");
  const todayShort = format(now, "dd MMM");
  const daysLeft = getDaysInMonth(now) - now.getDate() + 1;

  const { todayExpense, todayCount, safeDailySpend } = useMemo(() => {
    let total = 0;
    let count = 0;
    for (const tx of transactions) {
      if (tx.type === "expense" && tx.occurred_on?.startsWith(todayStr)) {
        total += Math.round(Number(tx.amount) || 0);
        count += 1;
      }
    }
    const overallBudget = budgets.find(b => b.month_year === currentMonth && b.category_id === null) ?? null;
    const monthExpense = filterTransactionsByMonth(transactions, currentMonth)
      .filter(tx => tx.type === "expense")
      .reduce((sum, tx) => sum + Math.round(Number(tx.amount) || 0), 0);
    const dailyLimit = overallBudget && overallBudget.amount_limit > monthExpense
      ? Math.round((overallBudget.amount_limit - monthExpense) / daysLeft)
      : 0;
    return { todayExpense: total, todayCount: count, safeDailySpend: dailyLimit };
  }, [transactions, budgets, todayStr, currentMonth, daysLeft]);

  const isOverDaily = safeDailySpend > 0 && todayExpense > safeDailySpend;
  const dailyPct = safeDailySpend > 0 ? Math.min(100, Math.round((todayExpense / safeDailySpend) * 100)) : 0;
  const mood = useMemo(() => {
    if (todayExpense === 0) return { img: "/mascots/capy-float-relax.png", label: "Belum jajan hari ini", status: "HEMAT" };
    if (isOverDaily) return { img: "/mascots/capy-frog-rain.png", label: "Pengeluaran melewati batas", status: "WASPADA" };
    return { img: "/mascots/capy-boba-love.png", label: "Masih aman terkendali", status: "AMAN" };
  }, [todayExpense, isOverDaily]);

  const uploadedPhotoStyle = widgetPhoto
    ? { backgroundImage: `linear-gradient(90deg, rgba(15,15,15,.84) 0%, rgba(15,15,15,.58) 56%, rgba(15,15,15,.24) 100%), url(${widgetPhoto})`, backgroundSize: "cover", backgroundPosition: "center" }
    : undefined;

  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-d2-cream p-4 sm:p-8">
      <section
        aria-label="Widget Jajan Hari Ini"
        style={uploadedPhotoStyle}
        className={cn("relative flex min-h-[340px] w-full max-w-5xl flex-col justify-between overflow-hidden rounded-[2rem] border-[3px] border-d2-dark p-4 shadow-neo sm:min-h-[420px] sm:p-6", !widgetPhoto && "bg-gradient-to-br from-d2-mint-light via-white to-d2-lavender")}
      >
        <header className="relative z-10 flex items-center gap-2">
          <span className="rounded-full border-2 border-d2-dark bg-d2-butter px-3 py-1 text-xs font-black uppercase text-d2-dark">Melodi • {todayShort}</span>
          <span className="rounded-full border-2 border-d2-dark bg-d2-mint px-3 py-1 text-xs font-black text-d2-dark">{mood.status}</span>
          <span className="flex-1" />
          <Link href="/settings" aria-label="Ganti foto widget" title="Ganti foto widget" className="grid h-10 w-10 place-items-center rounded-full border-2 border-d2-dark bg-white text-d2-dark"><Camera size={18} /></Link>
          <button type="button" onClick={togglePrivacyMode} aria-label={isPrivacyMode ? "Tampilkan nominal" : "Sembunyikan nominal"} className="grid h-10 w-10 place-items-center rounded-full border-2 border-d2-dark bg-white text-d2-dark">{isPrivacyMode ? <EyeOff size={18} /> : <Eye size={18} />}</button>
          <button type="button" onClick={() => void refreshAll()} aria-label="Refresh widget" className="grid h-10 w-10 place-items-center rounded-full border-2 border-d2-dark bg-white text-d2-dark"><RefreshCw size={16} className={isRefreshing ? "animate-spin" : ""} /></button>
        </header>

        {isLoading ? (
          <p className="relative z-10 my-auto text-center text-lg font-black text-d2-dark">Memuat jajan hari ini…</p>
        ) : !profile ? (
          <div className="relative z-10 my-auto text-center text-d2-dark">
            <p className="font-bold">Masuk untuk melihat ringkasan widget.</p>
            <Link href="/login?redirect=/widget" className="mt-3 inline-flex rounded-xl border-2 border-d2-dark bg-d2-dark px-4 py-2 font-black text-white">Masuk Couple Tracker</Link>
          </div>
        ) : (
          <div className="relative z-10 my-5 flex flex-col gap-4 sm:my-7 sm:flex-row sm:items-center sm:gap-6">
            {!widgetPhoto && <Image src={mood.img} alt="Maskot Capy" width={128} height={128} className="hidden h-32 w-32 object-contain drop-shadow md:block" />}
            <div className={cn("min-w-0 flex-1", widgetPhoto ? "text-white" : "text-d2-dark")}>
              <p className={cn("text-xs font-black uppercase tracking-wider sm:text-sm", widgetPhoto ? "text-white/80" : "text-d2-muted")}>Jajan Hari Ini{couple ? ` • ${todayCount} transaksi` : ""}</p>
              <p className="mt-1 truncate font-display text-4xl font-black leading-tight tabular-nums sm:text-6xl">{isPrivacyMode ? "Rp ••••••" : formatIDR(todayExpense)}</p>
              <p className={cn("mt-1 text-sm font-extrabold sm:text-lg", widgetPhoto ? "text-emerald-200" : "text-d2-dark/80")}>{mood.label}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link href="/transactions/new" className="inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-d2-dark bg-d2-dark px-5 font-black text-white"><Plus size={18} />Catat</Link>
                <Link href="/transactions/new?scan=1" className="inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-d2-dark bg-d2-mint px-5 font-black text-d2-dark"><ScanLine size={18} />Scan Struk</Link>
              </div>
            </div>
            {safeDailySpend > 0 && <div className="hidden w-48 rounded-2xl border-2 border-d2-dark bg-white/95 p-3 text-d2-dark sm:block"><p className="text-xs font-black">Batas harian</p><p className="font-bold">{formatIDR(safeDailySpend)}</p><div className="mt-2 h-2 overflow-hidden rounded-full border border-d2-dark bg-white"><div style={{ width: `${dailyPct}%` }} className={cn("h-full", isOverDaily ? "bg-d2-coral" : dailyPct >= 80 ? "bg-d2-butter-warm" : "bg-d2-mint")} /></div></div>}
          </div>
        )}

        <footer className="relative z-10 flex items-center gap-3 rounded-2xl border-2 border-d2-dark bg-white/95 p-3 text-d2-dark shadow-neo-sm sm:px-4">
          <Image src={mood.img} alt="Maskot status" width={40} height={40} className="h-10 w-10 shrink-0 object-contain" />
          <div className="min-w-0"><p className="font-display text-sm font-black">{mood.status === "AMAN" ? "Aman Terkendali" : mood.label}</p><p className="truncate text-xs font-bold text-d2-muted">{isOverDaily ? "Pengeluaran hari ini melewati batas." : "Jajan hari ini masih santai, semangat!"}</p></div>
        </footer>
      </section>
    </main>
  );
}

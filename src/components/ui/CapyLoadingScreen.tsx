"use client";

import React, { useEffect, useState } from "react";
import { CapyMiniIcon, CapyMiniVariant, CoupleCapyLoveIllustration } from "@/components/ui/BrandLogo";
import { HeartHandshake, Sparkles } from "lucide-react";

const LOADING_MESSAGES: Array<{ text: string; icon: CapyMiniVariant }> = [
  { text: "Menyiapkan ruang cuan Capy & Bara...", icon: "boba" },
  { text: "Menghitung jatah jajan aman berdua...", icon: "cool" },
  { text: "Mengecek catatan transaksi terbaru...", icon: "star" },
  { text: "Menyelaraskan dompet cinta kalian...", icon: "strawberry" },
  { text: "Sedikit lagi, santai kayak Capybara...", icon: "donut" },
];

export function CapyLoadingScreen() {
  const [msgIndex, setMsgIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setMsgIndex((prev) => (prev + 1) % LOADING_MESSAGES.length);
    }, 2400);
    return () => clearInterval(timer);
  }, []);

  const currentMsg = LOADING_MESSAGES[msgIndex];

  return (
    <div className="min-h-screen bg-d2-cream flex flex-col items-center justify-center p-4 sm:p-6 select-none">
      <div className="w-full max-w-[340px] sm:max-w-md rounded-3xl border-[2.5px] border-d2-dark bg-white p-6 sm:p-8 shadow-neo-lg text-center space-y-5 animate-in fade-in duration-300">
        
        {/* Top Status Pill */}
        <div className="flex justify-center">
          <span className="inline-flex items-center gap-2 rounded-full border-2 border-d2-dark bg-d2-butter px-3.5 py-1 text-[11px] sm:text-xs font-black text-d2-dark shadow-neo-sm">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-d2-mint-dark opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-d2-mint-dark"></span>
            </span>
            <span>Sinkronisasi Finansial Pasangan</span>
          </span>
        </div>

        {/* Center Animated Capy & Bara Couple Mascot */}
        <div className="flex justify-center py-2">
          <div className="relative p-2 rounded-2xl bg-d2-cream border-2 border-dashed border-d2-dark/20 animate-float">
            <CoupleCapyLoveIllustration className="w-32 h-20 sm:w-40 sm:h-24" />
          </div>
        </div>

        {/* Brand Title */}
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-black text-d2-dark tracking-tight">
            Melo<span className="text-d2-coral">di</span>
          </h1>
          <p className="text-xs sm:text-sm font-extrabold text-d2-muted">
            Two People, One Financial Journey
          </p>
        </div>

        {/* Neo-Brutalist Loading Bar with Animated Stripes */}
        <div className="space-y-1.5 pt-1">
          <div className="h-4 w-full rounded-full border-2 border-d2-dark bg-d2-cream overflow-hidden p-0.5 shadow-neo-sm">
            <div className="h-full rounded-full bg-gradient-to-r from-d2-mint via-d2-butter to-d2-coral animate-pulse" />
          </div>
          <div className="flex items-center justify-between text-[10px] font-black text-d2-muted px-1">
            <span>MEMUAT DATA</span>
            <span className="inline-flex items-center gap-1">
              <Sparkles size={11} className="text-amber-500" />
              <span>REALTIME SYNC</span>
            </span>
          </div>
        </div>

        {/* Rotating Couple Loading Text with Dynamic Capy Icon */}
        <div className="min-h-[44px] flex items-center justify-center rounded-2xl border-2 border-d2-dark bg-[#FFFDF7] p-2.5 shadow-neo-sm transition-all duration-300">
          <div className="inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-black text-d2-dark">
            <CapyMiniIcon variant={currentMsg.icon} size={20} className="shrink-0" />
            <span className="leading-snug">{currentMsg.text}</span>
          </div>
        </div>

        {/* Safe Guarantee Note */}
        <p className="text-[10px] sm:text-[11px] font-bold text-d2-muted/80">
          🔒 Catatan tersinkronisasi aman antar akun kalian berdua
        </p>
      </div>
    </div>
  );
}


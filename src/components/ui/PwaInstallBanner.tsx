"use client";

import React, { useEffect, useState } from "react";
import { Download, Share, Smartphone } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

export function PwaInstallBanner({ className = "" }: { className?: string }) {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [isInstalling, setIsInstalling] = useState(false);
  const [showManualGuide, setShowManualGuide] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const isInsideAndroidApk = Boolean(
      (window as Window & { MelodiAndroid?: unknown }).MelodiAndroid
    );
    const standalone =
      isInsideAndroidApk ||
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone ===
        true;
    setIsStandalone(standalone);
    if (standalone) return;

    const ua = window.navigator.userAgent;
    setIsIos(/iPhone|iPad|iPod/i.test(ua));

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsStandalone(true);
      setDeferredPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  if (isStandalone) return null;

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      setIsInstalling(true);
      try {
        await deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice.outcome === "accepted") {
          setIsStandalone(true);
        }
      } finally {
        setDeferredPrompt(null);
        setIsInstalling(false);
      }
    } else {
      setShowManualGuide((prev) => !prev);
    }
  };

  return (
    <div
      className={`w-full rounded-2xl border-[2.5px] border-d2-dark bg-d2-butter px-3.5 py-3 shadow-neo-sm text-left ${className}`}
    >
      <div className="flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/icons/icon-192.png?v=3"
            alt="Couple Tracker App"
            className="h-9 w-9 rounded-xl border-2 border-d2-dark bg-d2-cream shrink-0"
          />
          <div className="min-w-0">
            <p className="font-display text-xs sm:text-sm font-black text-d2-dark truncate">
              Install Couple Tracker
            </p>
            <p className="text-[11px] font-bold text-d2-dark/80 truncate">
              Buka lebih cepat &amp; full-screen di HP
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={isInstalling}
          onClick={handleInstallClick}
          className="inline-flex items-center gap-1.5 rounded-xl border-2 border-d2-dark bg-d2-mint px-3 py-1.5 text-xs font-black text-d2-dark shadow-neo-sm transition-transform duration-75 active:scale-95 disabled:opacity-50 shrink-0 whitespace-nowrap"
        >
          {deferredPrompt ? (
            <Download size={13} strokeWidth={2.8} />
          ) : (
            <Smartphone size={13} strokeWidth={2.6} />
          )}
          <span>{isInstalling ? "Memasang..." : "Install"}</span>
        </button>
      </div>

      {showManualGuide && !deferredPrompt && (
        <p className="mt-2 pt-2 border-t border-d2-dark/15 text-[11px] font-bold text-d2-dark/85 leading-snug">
          {isIos ? (
            <>
              Di iPhone Safari: ketuk ikon{" "}
              <Share size={12} className="inline -mt-0.5" /> <strong>Share</strong>{" "}
              di bawah layar, lalu pilih <strong>Add to Home Screen</strong>.
            </>
          ) : (
            <>
              Di Chrome HP: ketuk menu titik tiga (<strong>⋮</strong>) di pojok
              kanan atas, lalu pilih{" "}
              <strong>Install app / Tambahkan ke Layar Utama</strong>.
            </>
          )}
        </p>
      )}
    </div>
  );
}

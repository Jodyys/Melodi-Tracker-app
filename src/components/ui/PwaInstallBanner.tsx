"use client";

import React, { useEffect, useState } from "react";
import { Download, Share, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

const DISMISS_KEY = "melodi_pwa_install_dismissed_v1";

export function PwaInstallBanner() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isIosTip, setIsIosTip] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [isInstalling, setIsInstalling] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Already running as installed PWA
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone ===
        true;
    if (isStandalone) return;

    try {
      if (localStorage.getItem(DISMISS_KEY) === "1") return;
    } catch {
      // Ignore storage errors
    }

    // Android / Desktop Chrome/Edge native install prompt
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setIsVisible(true);
    };

    const handleAppInstalled = () => {
      setIsVisible(false);
      setDeferredPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleAppInstalled);

    // iOS Safari fallback tip
    const ua = window.navigator.userAgent;
    const isIos = /iPhone|iPad|iPod/i.test(ua);
    const isSafari = /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS/i.test(ua);
    if (isIos && isSafari) {
      setIsIosTip(true);
      setIsVisible(true);
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    setIsInstalling(true);
    try {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setIsVisible(false);
      }
    } finally {
      setDeferredPrompt(null);
      setIsInstalling(false);
    }
  };

  const handleDismiss = () => {
    setIsVisible(false);
    try {
      localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // Ignore storage errors
    }
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-20 lg:bottom-5 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-1.5rem)] max-w-md">
      <div className="flex items-center justify-between gap-2.5 rounded-2xl border-[2.5px] border-d2-dark bg-d2-butter px-3.5 py-2.5 shadow-neo">
        <div className="flex items-center gap-2.5 min-w-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/icons/icon-192.png"
            alt="Melodi App"
            className="h-9 w-9 rounded-xl border-2 border-d2-dark bg-d2-cream shrink-0"
          />
          <div className="min-w-0">
            <p className="font-display text-xs sm:text-sm font-black text-d2-dark truncate">
              Install Aplikasi Melodi
            </p>
            {isIosTip ? (
              <p className="text-[10px] sm:text-[11px] font-bold text-d2-dark/80 leading-tight">
                Ketuk <Share size={11} className="inline -mt-0.5" /> lalu{" "}
                <strong>Add to Home Screen</strong>
              </p>
            ) : (
              <p className="text-[10px] sm:text-[11px] font-bold text-d2-dark/80 truncate">
                Buka lebih cepat &amp; full-screen di HP
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {!isIosTip && deferredPrompt && (
            <button
              type="button"
              disabled={isInstalling}
              onClick={handleInstallClick}
              className="inline-flex items-center gap-1 rounded-xl border-2 border-d2-dark bg-d2-mint px-3 py-1.5 text-xs font-black text-d2-dark shadow-neo-sm transition-transform duration-75 active:scale-95 disabled:opacity-50 whitespace-nowrap"
            >
              <Download size={13} strokeWidth={2.8} />
              <span>{isInstalling ? "..." : "Install"}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Tutup banner install"
            className="flex h-7 w-7 items-center justify-center rounded-lg border-2 border-d2-dark bg-white text-d2-dark transition-transform duration-75 active:scale-90"
          >
            <X size={13} strokeWidth={2.8} />
          </button>
        </div>
      </div>
    </div>
  );
}

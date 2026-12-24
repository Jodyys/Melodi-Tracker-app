"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Lock } from "lucide-react";
import { BrandLogo, CapyMiniIcon } from "@/components/ui/BrandLogo";
import { LandingSections } from "@/components/landing/LandingSections";
import { useCoupleWorkspace } from "@/hooks/useCoupleWorkspace";

const ONBOARDING_STORAGE_KEY = "melodi_onboarding_seen_v1";

export default function WelcomePage() {
  const { profile } = useCoupleWorkspace();
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);

  useEffect(() => {
    try {
      if (!profile && !window.localStorage.getItem(ONBOARDING_STORAGE_KEY)) {
        setIsOnboardingOpen(true);
      }
    } catch {
      // Ignore storage access errors in private browsing
    }
  }, [profile]);

  const closeOnboarding = () => {
    setIsOnboardingOpen(false);
    try {
      window.localStorage.setItem(ONBOARDING_STORAGE_KEY, "1");
    } catch {
      // Ignore storage access errors
    }
  };

  const [slide, setSlide] = useState(0);
  const onboarding = [
    { title: "Melodi Couple Tracker", description: "Kelola pemasukan, pengeluaran, dan tujuan keuangan bareng pasangan.", image: "/mascots/onboarding-together.png" },
    { title: "Catat Cuan Berdua", description: "Pantau transaksi bersama dengan mudah setiap hari.", image: "/mascots/onboarding-transactions.png" },
    { title: "Wujudkan Tujuan Bersama", description: "Tabung dan capai impian kalian sedikit demi sedikit.", image: "/mascots/onboarding-goals.png" },
  ];

  return (
    <div className="min-h-[100dvh] bg-d2-cream text-d2-dark flex flex-col overflow-x-hidden">
      {isOnboardingOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-d2-coral-light p-4 sm:p-6">
          <section aria-label="Perkenalan Melodi Couple Tracker" className="flex max-h-[calc(100dvh-1rem)] w-full max-w-md flex-col overflow-y-auto rounded-[2rem] border-[2.5px] border-d2-dark bg-white p-4 shadow-neo-lg sm:max-h-[calc(100dvh-2rem)] sm:p-5">
            <BrandLogo size="sm" className="mx-auto" />
            <div className="relative mt-3 aspect-[16/9] max-h-[34dvh] shrink-0 overflow-hidden rounded-3xl border-[2.5px] border-d2-dark bg-d2-mint p-2 shadow-neo-sm sm:mt-4 sm:p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={onboarding[slide].image} alt="Ilustrasi pasangan capybara" className="h-full w-full object-contain" />
            </div>
            <h1 className="mt-3 text-center font-display text-xl font-black leading-tight sm:mt-4 sm:text-2xl">{onboarding[slide].title}</h1>
            <p className="mt-1.5 text-center text-sm font-bold leading-relaxed text-d2-muted">{onboarding[slide].description}</p>
            <div className="mt-3 flex justify-center gap-2" aria-label={`Slide ${slide + 1} dari 3`}>{onboarding.map((_, index) => <button key={index} type="button" onClick={() => setSlide(index)} aria-label={`Buka slide ${index + 1}`} className={`h-2.5 w-2.5 rounded-full border border-d2-dark ${slide === index ? "bg-d2-coral" : "bg-white"}`} />)}</div>
            <div className="mt-3 flex gap-2 sm:mt-4">
              <button type="button" onClick={closeOnboarding} className="inline-flex min-h-11 items-center justify-center rounded-2xl border-[2.5px] border-d2-dark bg-white px-4 py-2.5 font-display text-sm font-black text-d2-dark shadow-neo-sm">Lewati</button>
              <button type="button" onClick={() => slide < 2 ? setSlide(slide + 1) : closeOnboarding()} className="inline-flex min-h-11 flex-1 items-center justify-center rounded-2xl border-[2.5px] border-d2-dark bg-d2-coral-dark px-5 py-2.5 font-display font-black text-white shadow-neo-sm">{slide < 2 ? "Lanjut" : "Mulai"}</button>
            </div>
          </section>
        </div>
      )}
      {/* Top Navbar */}
      <header className="border-b-[2.5px] border-d2-dark bg-white lg:bg-white/95 lg:backdrop-blur-md sticky top-0 z-20">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6 sm:py-4 lg:px-8">
          <div className="min-w-0 shrink">
            <BrandLogo size="sm" />
          </div>
          <nav className="mr-auto ml-10 hidden items-center gap-7 text-sm font-bold text-d2-dark md:flex" aria-label="Navigasi utama">
            <a href="#fitur" className="hover:text-d2-coral">Fitur</a>
            <a href="#cara-kerja" className="hover:text-d2-coral">Alur Kerja</a>
          </nav>
          <div className="ml-auto flex items-center gap-1.5 sm:gap-3 shrink-0">


            {profile ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 sm:gap-2 rounded-xl sm:rounded-2xl border-[2.5px] border-d2-dark bg-d2-butter px-3 py-1.5 sm:px-5 sm:py-2.5 font-display text-xs sm:text-sm font-black text-d2-dark shadow-neo-sm transition-transform duration-75 hover:-translate-y-0.5 active:scale-95 whitespace-nowrap"
              >
                <span>Buka Dashboard</span>
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center rounded-xl sm:rounded-2xl border-2 border-d2-dark bg-white px-2.5 py-1.5 sm:px-4 sm:py-2 text-[11px] sm:text-sm font-black text-d2-dark shadow-neo-sm transition-transform duration-75 hover:bg-d2-butter active:scale-95 whitespace-nowrap"
                >
                  Masuk
                </Link>
                <Link
                  href="/register"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl sm:rounded-2xl border-[2.5px] border-d2-dark bg-d2-coral-dark px-3 py-1.5 sm:px-5 sm:py-2 font-display text-[11px] sm:text-sm font-black text-white shadow-neo-sm transition-transform duration-75 hover:-translate-y-0.5 active:scale-95 whitespace-nowrap"
                >
                  <span>Daftar Gratis</span>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <LandingSections />

      {/* Footer */}
      <footer className="border-t-[2.5px] border-d2-dark bg-d2-cream py-8">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <BrandLogo size="sm" />
          <div className="flex items-center gap-2 text-xs font-extrabold text-d2-muted">
            <Lock size={13} />
            <span className="inline-flex items-center gap-1.5">
              Melodi - Couple Tracker <CapyMiniIcon variant="boba" size={18} />
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}

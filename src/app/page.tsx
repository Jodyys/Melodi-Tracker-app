"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  EyeOff,
  HeartHandshake,
  Lock,
  PiggyBank,
  ShieldCheck,
  Sparkles,
  Wand2,
} from "lucide-react";
import {
  BrandLogo,
  CapyLaptopIllustration,
  CapyMiniIcon,
  CoupleCapyLoveIllustration,
} from "@/components/ui/BrandLogo";
import { PwaInstallBanner } from "@/components/ui/PwaInstallBanner";
import { useCoupleWorkspace } from "@/hooks/useCoupleWorkspace";
import { useLanguage } from "@/hooks/useLanguage";

export default function WelcomePage() {
  const { profile } = useCoupleWorkspace();
  const { language, toggleLanguage, t } = useLanguage();
  const [previewPrivacy, setPreviewPrivacy] = useState(false);

  return (
    <div className="min-h-screen bg-d2-cream text-d2-dark flex flex-col overflow-x-hidden">
      {/* Top Navbar */}
      <header className="border-b-[2.5px] border-d2-dark bg-white lg:bg-white/95 lg:backdrop-blur-md sticky top-0 z-20">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6 sm:py-4 lg:px-8">
          <div className="min-w-0 shrink">
            <BrandLogo size="sm" showTagline taglineText={t.tagline} />
          </div>
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            {/* Language Switcher */}
            <button
              type="button"
              onClick={toggleLanguage}
              title={language === "id" ? "Switch to English" : "Ganti ke Bahasa Indonesia"}
              className="inline-flex items-center justify-center gap-1 rounded-full border-2 border-d2-dark bg-white px-2 sm:px-2.5 py-1 text-[11px] sm:text-xs font-black text-d2-dark shadow-neo-sm hover:bg-d2-butter transition-transform duration-75 active:scale-95 whitespace-nowrap"
            >
              <span>{language === "id" ? "🇮🇩 ID" : "🇬🇧 EN"}</span>
            </button>

            {profile ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 sm:gap-2 rounded-xl sm:rounded-2xl border-[2.5px] border-d2-dark bg-d2-butter px-3 py-1.5 sm:px-5 sm:py-2.5 font-display text-xs sm:text-sm font-black text-d2-dark shadow-neo-sm transition-transform duration-75 hover:-translate-y-0.5 active:scale-95 whitespace-nowrap"
              >
                <span>Buka Dashboard</span>
                <ArrowRight size={15} />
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
                  className="inline-flex items-center justify-center gap-1 sm:gap-1.5 rounded-xl sm:rounded-2xl border-[2.5px] border-d2-dark bg-d2-coral px-2.5 py-1.5 sm:px-5 sm:py-2 font-display text-[11px] sm:text-sm font-black text-white shadow-neo-sm transition-transform duration-75 hover:-translate-y-0.5 active:scale-95 whitespace-nowrap"
                >
                  <span>Mulai Gratis</span>
                  <span className="hidden sm:inline-flex">
                    <CapyMiniIcon variant="wave" size={18} />
                  </span>
                  <ArrowRight size={13} className="sm:hidden shrink-0" />
                  <ArrowRight size={14} className="hidden sm:inline shrink-0" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="mx-auto max-w-6xl px-4 pt-5 pb-12 sm:px-6 sm:pt-10 sm:pb-16 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
            {/* Left Hero Copy */}
            <div className="lg:col-span-7 space-y-4 sm:space-y-6 text-center lg:text-left">
              {/* Mobile Cute Mascot Hero Banner (Visible above the fold on Phones) */}
              <div className="lg:hidden mx-auto max-w-sm rounded-3xl border-[2.5px] border-d2-dark bg-d2-lavender p-3.5 shadow-neo-sm flex items-center justify-between gap-3 text-left">
                <CoupleCapyLoveIllustration className="w-20 h-16 shrink-0" />
                <div className="min-w-0">
                  <span className="inline-flex items-center gap-1 rounded-full border border-d2-dark bg-d2-butter px-2 py-0.5 text-[10px] font-black text-d2-dark">
                    <CapyMiniIcon variant="frog" size={14} />
                    <span>Real-Time Couple Sync</span>
                  </span>
                  <p className="mt-1 font-display text-sm font-black text-d2-dark leading-tight">
                    Capy &amp; Bara Siap Jaga Cuan Kalian Berdua! 💕
                  </p>
                  <p className="text-[11px] font-bold text-d2-dark/75">
                    {t.tagline}
                  </p>
                </div>
              </div>

              <div className="hidden lg:inline-flex items-center gap-2 rounded-full border-2 border-d2-dark bg-d2-butter px-4 py-1.5 text-xs font-black text-d2-dark shadow-neo-sm">
                <CapyMiniIcon variant="frog" size={18} />
                <span>
                  Aplikasi Keuangan Pasangan Gen Z • Real-Time Sync
                </span>
              </div>

              <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-d2-dark leading-[1.15] sm:leading-[1.08]">
                Kelola Cuan{" "}
                <span className="inline-block rounded-2xl border-[2.5px] border-d2-dark bg-d2-mint px-2.5 sm:px-3 py-0.5 shadow-neo-sm">
                  Berdua
                </span>{" "}
                Jadi Lebih{" "}
                <span className="inline-block rounded-2xl border-[2.5px] border-d2-dark bg-d2-coral px-2.5 sm:px-3 py-0.5 text-white shadow-neo-sm mt-1">
                  Seru &amp; Cute!
                </span>
              </h1>

              <p className="text-xs sm:text-lg font-bold text-d2-muted max-w-xl mx-auto lg:mx-0 leading-relaxed">
                <strong className="text-d2-dark">Melodi</strong> (
                <span className="italic text-d2-dark/90">
                  {t.tagline}
                </span>
                ) membantu kamu dan pasangan mengatur pemasukan, jajan harian,
                hingga tabungan impian bersama maskot kembar{" "}
                <strong className="text-d2-dark">Capy &amp; Bara</strong>!
              </p>

              {/* CTA Buttons */}
              <div className="grid grid-cols-1 sm:flex sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-2.5 sm:gap-4 pt-1">
                <Link
                  href={profile ? "/dashboard" : "/register"}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl border-[2.5px] border-d2-dark bg-d2-dark px-5 sm:px-7 py-3.5 sm:py-4 font-display text-sm sm:text-base font-black text-white shadow-neo transition hover:-translate-y-0.5"
                >
                  <span>
                    {profile ? "Buka Ruang Cuan" : "Daftar Akun Pasangan"}
                  </span>
                  <CapyMiniIcon variant="hearts" size={22} />
                  <ArrowRight size={16} strokeWidth={2.8} />
                </Link>

                <Link
                  href={profile ? "/invite" : "/login"}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl border-[2.5px] border-d2-dark bg-white px-5 sm:px-6 py-3 sm:py-4 font-display text-sm sm:text-base font-black text-d2-dark shadow-neo-sm transition hover:-translate-y-0.5 hover:bg-d2-butter"
                >
                  <HeartHandshake size={17} />
                  <span>
                    {profile ? "Undang Pasangan" : "Punya Kode Undangan?"}
                  </span>
                </Link>
              </div>

              <div className="max-w-md mx-auto lg:mx-0">
                <PwaInstallBanner />
              </div>

              {/* 3-Column Cute Bento Highlights (Side-by-side on Mobile & Desktop!) */}
              <div className="grid grid-cols-3 gap-2 sm:gap-3 pt-1 sm:pt-3 max-w-lg mx-auto lg:mx-0 text-left">
                <div className="rounded-2xl border-2 border-d2-dark bg-d2-mint p-2.5 sm:p-3.5 shadow-neo-sm flex flex-col justify-between">
                  <span className="text-base sm:text-lg leading-none">✨</span>
                  <div className="mt-1.5">
                    <p className="font-display text-xs sm:text-base font-black text-d2-dark leading-tight">
                      Catat Kilat
                    </p>
                    <p className="text-[10px] sm:text-xs font-extrabold text-d2-dark/80 mt-0.5">
                      Ketik 1 Kalimat
                    </p>
                  </div>
                </div>
                <div className="rounded-2xl border-2 border-d2-dark bg-d2-lavender p-2.5 sm:p-3.5 shadow-neo-sm flex flex-col justify-between">
                  <CapyMiniIcon variant="star" size={20} />
                  <div className="mt-1.5">
                    <p className="font-display text-xs sm:text-base font-black text-d2-dark leading-tight">
                      AI Summary
                    </p>
                    <p className="text-[10px] sm:text-xs font-extrabold text-d2-dark/80 mt-0.5">
                      Insight Berdua
                    </p>
                  </div>
                </div>
                <div className="rounded-2xl border-2 border-d2-dark bg-d2-butter p-2.5 sm:p-3.5 shadow-neo-sm flex flex-col justify-between">
                  <span className="text-base sm:text-lg leading-none">🔄</span>
                  <div className="mt-1.5">
                    <p className="font-display text-xs sm:text-base font-black text-d2-dark leading-tight">
                      2 Akun Live
                    </p>
                    <p className="text-[10px] sm:text-xs font-extrabold text-d2-dark/80 mt-0.5">
                      Sinkron Instan
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Interactive Kawaii Neobrutalist Preview Card */}
            <div className="lg:col-span-5">
              <div className="rounded-[28px] border-[2.5px] border-d2-dark bg-d2-cream p-4 sm:p-5 shadow-neo-lg space-y-4">
                {/* Coral Hero Preview */}
                <div className="relative overflow-hidden rounded-3xl border-[2.5px] border-d2-dark bg-d2-coral p-5 text-white shadow-neo-sm">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-extrabold text-white/90">
                        ← Ruang Cuan Berdua
                      </p>
                      <h3 className="mt-1 font-display text-2xl font-black">
                        Report Bulanan
                      </h3>
                      <p className="text-xs font-bold text-white/90">
                        Insight keuangan pasanganmu dari Melodi
                      </p>
                    </div>
                    <CapyLaptopIllustration className="w-20 h-16 shrink-0" />
                  </div>
                </div>

                {/* 3-Column KPI Preview */}
                <div className="grid grid-cols-3 gap-2.5">
                  <div className="rounded-2xl border-2 border-d2-dark bg-d2-mint p-3 shadow-neo-sm">
                    <p className="text-[11px] font-extrabold text-d2-dark">
                      Pemasukan
                    </p>
                    <p className="mt-1 font-display text-sm font-black text-d2-dark">
                      {previewPrivacy ? "Rp •••" : "Rp18,5jt"}
                    </p>
                  </div>
                  <div className="rounded-2xl border-2 border-d2-dark bg-d2-coral-light p-3 shadow-neo-sm">
                    <p className="text-[11px] font-extrabold text-d2-dark">
                      Pengeluaran
                    </p>
                    <p className="mt-1 font-display text-sm font-black text-d2-dark">
                      {previewPrivacy ? "Rp •••" : "Rp7,2jt"}
                    </p>
                  </div>
                  <div className="rounded-2xl border-2 border-d2-dark bg-d2-butter p-3 shadow-neo-sm">
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] font-extrabold text-d2-dark">
                        Selisih
                      </p>
                      <button
                        type="button"
                        onClick={() => setPreviewPrivacy((p) => !p)}
                        className="text-d2-dark"
                        title="Sensor Nominal"
                      >
                        <EyeOff size={12} />
                      </button>
                    </div>
                    <p className="mt-1 font-display text-sm font-black text-d2-dark">
                      {previewPrivacy ? "Rp •••" : "Rp11,3jt"}
                    </p>
                  </div>
                </div>

                {/* Lavender Capy & Bara AI Summary Preview */}
                <div className="rounded-3xl border-2 border-d2-dark bg-d2-lavender p-4 shadow-neo-sm">
                  <div className="flex items-center gap-3">
                    <CoupleCapyLoveIllustration className="w-16 h-14 shrink-0" />
                    <div>
                      <p className="font-display text-base font-black text-d2-dark">
                        Capy &amp; Bara AI Summary
                      </p>
                      <p className="mt-0.5 text-xs font-bold text-d2-dark/85">
                        📊 Tabungan kalian naik 38% bulan ini! Target Bali
                        Anniversary Trip sudah 75% tercapai! 💪
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Feature Bento Grid */}
        <section className="border-t-[2.5px] border-d2-dark bg-white py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-d2-dark bg-d2-butter px-3.5 py-1 text-xs font-black text-d2-dark mb-3 shadow-neo-sm">
                <Sparkles size={13} />
                <span>Kenapa Pasangan Suka Melodi?</span>
              </span>
              <h2 className="font-display text-3xl font-black text-d2-dark inline-flex items-center justify-center gap-2 flex-wrap">
                <span>Atur Keuangan Berdua Tanpa Drama</span>
                <CapyMiniIcon variant="hearts" size={34} />
              </h2>
              <p className="mt-2 text-sm font-bold text-d2-muted">
                Tidak perlu spreadsheet ribet atau sungkan tanya pengeluaran
                pasangan. Semua tercatat rapi, menggemaskan, dan aman.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="rounded-3xl border-[2.5px] border-d2-dark bg-d2-mint p-6 shadow-neo">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-d2-dark bg-white mb-4 shadow-neo-sm">
                  <Wand2 size={22} />
                </div>
                <h3 className="font-display text-lg font-black text-d2-dark">
                  Catat Kilat Pintar
                </h3>
                <p className="mt-2 text-xs font-bold text-d2-dark/85 leading-relaxed">
                  Ketik satu kalimat singkat seperti &ldquo;Makan malam
                  150rb&rdquo;, sistem langsung mendeteksi nominal Rupiah dan
                  kategorinya.
                </p>
              </div>

              <div className="rounded-3xl border-[2.5px] border-d2-dark bg-d2-lavender p-6 shadow-neo">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-d2-dark bg-white mb-4 shadow-neo-sm">
                  <BarChart3 size={22} />
                </div>
                <h3 className="font-display text-lg font-black text-d2-dark">
                  Report Bulanan &amp; AI
                </h3>
                <p className="mt-2 text-xs font-bold text-d2-dark/85 leading-relaxed">
                  Capy &amp; Bara memberikan ringkasan keuangan otomatis, batas
                  jajan harian aman, dan grafik perbandingan pasangan.
                </p>
              </div>

              <div className="rounded-3xl border-[2.5px] border-d2-dark bg-d2-butter p-6 shadow-neo">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-d2-dark bg-white mb-4 shadow-neo-sm">
                  <PiggyBank size={22} />
                </div>
                <h3 className="font-display text-lg font-black text-d2-dark">
                  Dream Planner Berdua
                </h3>
                <p className="mt-2 text-xs font-bold text-d2-dark/85 leading-relaxed">
                  Wujudkan goals tabungan bersama mulai dari liburan, gadget
                  baru, dana darurat, hingga tabungan pernikahan.
                </p>
              </div>

              <div className="rounded-3xl border-[2.5px] border-d2-dark bg-d2-coral-light p-6 shadow-neo">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-d2-dark bg-white mb-4 shadow-neo-sm">
                  <ShieldCheck size={22} />
                </div>
                <h3 className="font-display text-lg font-black text-d2-dark">
                  Mode Privasi &amp; RLS
                </h3>
                <p className="mt-2 text-xs font-bold text-d2-dark/85 leading-relaxed">
                  Dilengkapi tombol Sensor Saldo 1-klik saat di tempat umum
                  serta proteksi Supabase Row Level Security (RLS).
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t-[2.5px] border-d2-dark bg-d2-cream py-8">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <BrandLogo size="sm" showTagline taglineText={t.tagline} />
          <div className="flex items-center gap-2 text-xs font-extrabold text-d2-muted">
            <Lock size={13} />
            <span className="inline-flex items-center gap-1.5">
              Melodi <CapyMiniIcon variant="boba" size={18} /> • {t.tagline}
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}

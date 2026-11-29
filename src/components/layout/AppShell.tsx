"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeftRight,
  BarChart3,
  Eye,
  EyeOff,
  HeartHandshake,
  LayoutDashboard,
  Menu,
  LogOut,
  PiggyBank,
  Plus,
  Radio,
  Settings,
  Sparkles,
  StickyNote,
  Target,
  UserPlus,
  X,
} from "lucide-react";
import {
  BrandLogo,
  CapyMiniIcon,
  PartnerAvatar,
} from "@/components/ui/BrandLogo";
import { CapyLoadingScreen } from "@/components/ui/CapyLoadingScreen";
import { AppLockOverlay } from "@/components/ui/AppLockOverlay";
import { useCoupleWorkspace } from "@/hooks/useCoupleWorkspace";
import { useLanguage } from "@/hooks/useLanguage";
import { cn } from "@/utils/cn";

export function AppShell({ children }: { children: React.ReactNode }) {
  const mobileMenu = React.useRef<HTMLDialogElement>(null);
  const pathname = usePathname();
  const router = useRouter();
  const { language, toggleLanguage, t } = useLanguage();
  const {
    profile,
    couple,
    members,
    partnerMember,
    isLoading,
    realtimeStatus,
    lastRealtimeEvent,
    isLiveSupabase,
    isPrivacyMode,
    togglePrivacyMode,
    toast,
    hideToast,
    signOut,
  } = useCoupleWorkspace();

  const navItems = [
    {
      href: "/dashboard",
      label: t.navDashboard,
      icon: LayoutDashboard,
      capySrc: "/mascots/capy-onsen.png",
      capyAlt: "Melodi Home",
    },
    {
      href: "/statistics",
      label: t.navReport,
      icon: BarChart3,
      capySrc: "/mascots/capy-laptop.png",
      capyAlt: "Capy Laptop Report",
    },
    {
      href: "/transactions",
      label: t.navTransactions,
      icon: ArrowLeftRight,
      capySrc: "/mascots/capy-fries-snack.png",
      capyAlt: "Capy Transaksi Belanja",
    },
    {
      href: "/budget",
      label: t.navBudget,
      icon: Target,
      capySrc: "/mascots/capy-frog-rain.png",
      capyAlt: "Capy Budget Payung Kodok",
    },
    {
      href: "/savings",
      label: t.navSavings,
      icon: PiggyBank,
      capySrc: "/mascots/capy-float-relax.png",
      capyAlt: "Capy Dream Planner Pelampung",
    },
    {
      href: "/invite",
      label: t.navInvite,
      icon: UserPlus,
      capySrc: "/mascots/capy-boba-love.png",
      capyAlt: "Capy Ruang Pasangan",
    },
    {
      href: "/settings",
      label: t.navSettings,
      icon: Settings,
      capySrc: "/mascots/capy-scooter-ride.png",
      capyAlt: "Capy Pengaturan Vespa",
    },
  ];

  useEffect(() => {
    if (!isLoading && !profile) {
      const target = encodeURIComponent(pathname || "/dashboard");
      router.replace(`/login?redirect=${target}`);
    }
  }, [isLoading, profile, pathname, router]);

  if (isLoading || !profile) {
    return <CapyLoadingScreen />;
  }

  const handleLogout = async () => {
    await signOut();
    router.replace("/login");
  };

  return (
    <div className="min-h-screen bg-d2-cream text-d2-dark flex flex-col lg:flex-row overflow-x-hidden">
      <AppLockOverlay onSignOut={handleLogout} />
      {/* DESKTOP SIDEBAR */}
      <aside className="hidden lg:flex lg:w-72 lg:flex-col lg:fixed lg:inset-y-0 border-r-[2.5px] border-d2-dark bg-white z-30">
        <div className="p-6 border-b-[2.5px] border-d2-dark bg-d2-cream">
          <Link href="/dashboard">
            <BrandLogo size="md" showTagline taglineText="Finance Tracker" />
          </Link>
        </div>

        {/* Couple Status Card */}
        <div className="px-5 pt-5">
          {couple ? (
            <div className="rounded-3xl border-[2.5px] border-d2-dark bg-d2-lavender p-4 shadow-neo-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-d2-mint px-2.5 py-0.5 text-[11px] font-extrabold text-d2-dark border-2 border-d2-dark">
                  <HeartHandshake size={12} />
                  {members.length === 2 ? t.coupleTerhubung : "1/2 Partner"}
                </span>
                <span
                  title={`Realtime: ${realtimeStatus}`}
                  className="inline-flex items-center gap-1.5 text-[10px] font-black px-2.5 py-0.5 rounded-full border-2 border-d2-dark bg-[#FF4D4D] text-white shadow-neo-sm"
                >
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
                  </span>
                  <span>{t.live}</span>
                </span>
              </div>

              <p className="mt-2.5 font-display text-base font-black text-d2-dark truncate">
                {couple.name}
              </p>

              <div className="mt-3 flex items-center justify-between">
                <div className="flex items-center -space-x-2">
                  <PartnerAvatar profile={profile} size="sm" />
                  {partnerMember?.profile ? (
                    <PartnerAvatar profile={partnerMember.profile} size="sm" />
                  ) : (
                    <Link
                      href="/invite"
                      title="Undang pasanganmu"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-dashed border-d2-dark bg-white text-xs font-black text-d2-dark hover:bg-d2-butter"
                    >
                      +
                    </Link>
                  )}
                </div>
                <span className="text-xs font-extrabold text-d2-dark/80">
                  {partnerMember?.profile
                    ? `${t.kamuDan} ${partnerMember.profile.full_name.split(" ")[0]}`
                    : t.undangPartner}
                </span>
              </div>
            </div>
          ) : (
            <Link
              href="/invite"
              className="block rounded-3xl border-[2.5px] border-dashed border-d2-dark bg-d2-butter p-4 shadow-neo-sm transition hover:-translate-y-0.5"
            >
              <div className="flex items-center gap-2 font-display text-sm font-black text-d2-dark">
                <Sparkles size={16} />
                <span>{t.sambungkanPasangan}</span>
                <CapyMiniIcon variant="wave" size={20} />
              </div>
              <p className="mt-1 text-xs font-bold text-d2-dark/80">
                {t.sambungkanPasanganSub}
              </p>
            </Link>
          )}
        </div>

        {/* Quick New Transaction CTA */}
        <div className="px-4 pt-4">
          <Link
            href="/transactions/new"
            className="flex w-full items-center gap-3 rounded-2xl border-[2.5px] border-d2-dark bg-d2-coral py-3 px-4 font-display text-sm font-black text-white shadow-neo-sm transition hover:-translate-y-0.5 hover:bg-d2-coral-dark active:translate-y-0"
          >
            <Plus size={18} strokeWidth={2.8} />
            <span>{t.catatBtn}</span>
          </Link>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-4 py-4 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={true}
                className={cn(
                  "group flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-extrabold transition active:scale-95 touch-manipulation select-none",
                  isActive
                    ? "border-[2.5px] border-d2-dark bg-d2-butter text-d2-dark shadow-neo-sm"
                    : "border-2 border-transparent text-d2-muted hover:border-d2-dark/30 hover:bg-d2-cream hover:text-d2-dark"
                )}
              >
                {/* Capy Sticker Icon Badge */}
                <div
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-xl border-2 border-d2-dark shrink-0 overflow-hidden transition-all duration-200 group-hover:scale-105 group-hover:rotate-3",
                    isActive
                      ? "bg-white shadow-neo-sm"
                      : "bg-white/80 group-hover:bg-white"
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.capySrc}
                    alt={item.capyAlt}
                    draggable={false}
                    className="h-7 w-7 object-contain select-none"
                  />
                </div>
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* User Footer */}
        <div className="p-4 border-t-[2.5px] border-d2-dark bg-d2-cream">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <PartnerAvatar profile={profile} size="sm" />
              <div className="min-w-0">
                <p className="text-sm font-black text-d2-dark truncate">
                  {profile.full_name}
                </p>
                <p className="text-xs font-bold text-d2-muted truncate">
                  {profile.email}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              title="Keluar"
              className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-d2-dark bg-white text-d2-dark shadow-neo-sm transition hover:bg-d2-coral-light"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 lg:pl-72 flex flex-col min-h-screen pb-28 lg:pb-12 min-w-0">
        {/* TOP HEADER (Mobile & Desktop) */}
        <header className="sticky top-0 z-20 border-b-[2.5px] border-d2-dark bg-d2-cream lg:bg-d2-cream/95 lg:backdrop-blur-md px-3 py-2.5 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-2">
            <div className="flex items-center gap-2 lg:hidden min-w-0">
              <Link href="/dashboard" className="shrink-0">
                <BrandLogo size="sm" showTagline taglineText={language === "id" ? "Cuan Berdua" : "Couple Finance"} />
              </Link>
            </div>

            <div className="hidden lg:flex items-center gap-2 text-xs font-extrabold text-d2-dark">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white border-2 border-d2-dark px-3.5 py-1 text-d2-dark shadow-neo-sm">
                <CapyMiniIcon variant="boss" size={18} />
                <span>Melodi • {t.tagline}</span>
              </span>
              {!isLiveSupabase && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-d2-butter border-2 border-d2-dark px-3 py-1 text-d2-dark shadow-neo-sm">
                  {t.modeLokalAktif}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {lastRealtimeEvent && (
                <span className="hidden xl:inline-flex items-center gap-1.5 rounded-full bg-d2-mint border-2 border-d2-dark px-3 py-1 text-xs font-extrabold text-d2-dark shadow-neo-sm">
                  <Radio size={12} />
                  {t.sinkron}: {lastRealtimeEvent.table}
                </span>
              )}

              {/* Language Switcher Pill */}
              <button
                type="button"
                onClick={toggleLanguage}
                title={language === "id" ? "Switch to English" : "Ganti ke Bahasa Indonesia"}
                className="hidden lg:inline-flex items-center justify-center gap-1 rounded-full border-2 border-d2-dark bg-white px-2.5 py-1 text-xs font-black text-d2-dark shadow-neo-sm hover:bg-d2-butter transition active:translate-y-0.5"
              >
                <span>{language === "id" ? "🇮🇩 ID" : "🇬🇧 EN"}</span>
              </button>

              {/* Privacy Mode Toggle (Sensor Nominal Cuan) */}
              <button
                type="button"
                onClick={togglePrivacyMode}
                title={
                  isPrivacyMode
                    ? "Tampilkan nominal saldo"
                    : "Sensor nominal saldo (Mode Privasi)"
                }
                className={cn(
                  "inline-flex items-center justify-center gap-1.5 rounded-full border-2 border-d2-dark h-11 w-11 lg:h-auto lg:w-auto lg:px-3 lg:py-1 text-xs font-extrabold transition shadow-neo-sm",
                  isPrivacyMode
                    ? "bg-d2-butter text-d2-dark"
                    : "bg-white text-d2-dark hover:bg-d2-butter"
                )}
              >
                {isPrivacyMode ? <EyeOff size={14} /> : <Eye size={14} />}
                <span className="hidden lg:inline">
                  {isPrivacyMode ? t.saldoDisensor : t.sensorSaldo}
                </span>
              </button>

              {couple ? (
                <Link
                  href="/invite"
                  title="Ruang Pasangan & Kode Undangan"
                  className="hidden lg:inline-flex items-center gap-1.5 rounded-full border-2 border-d2-dark bg-white px-2 py-1 sm:px-3 text-xs font-extrabold text-d2-dark shadow-neo-sm"
                >
                  <div className="flex -space-x-1.5">
                    <PartnerAvatar profile={profile} size="xs" />
                    {partnerMember?.profile ? (
                      <PartnerAvatar profile={partnerMember.profile} size="xs" />
                    ) : (
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border-2 border-dashed border-d2-dark bg-d2-butter text-[10px] font-black text-d2-dark">
                        +
                      </span>
                    )}
                  </div>
                  <span className="max-w-[110px] truncate hidden sm:inline">
                    {couple.name}
                  </span>
                </Link>
              ) : null}
              <Link href="/notes" title={language === "id" ? "Catatan" : "Notes"}
                className="hidden lg:inline-flex h-8 w-8 items-center justify-center rounded-xl border-2 border-d2-dark bg-d2-butter">
                <StickyNote size={15} />
              </Link>
              <button type="button" aria-haspopup="dialog" onClick={() => mobileMenu.current?.showModal()}
                className="inline-flex lg:hidden h-11 items-center gap-2 rounded-xl border-2 border-d2-dark bg-white px-3 text-sm font-bold">
                <Menu size={18} /> Menu
              </button>
              <dialog ref={mobileMenu} aria-labelledby="mobile-menu-title"
                className="m-auto w-[min(90vw,24rem)] rounded-2xl border-2 border-d2-dark bg-d2-cream p-4 text-d2-dark backdrop:bg-black/40"
                onClick={event => { if (event.target === event.currentTarget) mobileMenu.current?.close(); }}>
                <div className="flex items-center justify-between">
                  <h2 id="mobile-menu-title" className="font-display text-lg font-bold">Menu</h2>
                  <button type="button" aria-label={language === "id" ? "Tutup menu" : "Close menu"}
                    className="grid h-11 w-11 place-items-center" onClick={() => mobileMenu.current?.close()}><X size={20} /></button>
                </div>
                <nav className="divide-y divide-d2-dark/15">
                  {[
                    { href: "/savings", label: t.navSavings, icon: PiggyBank },
                    { href: "/invite", label: t.navInvite, icon: UserPlus },
                    { href: "/notes", label: "Notes", icon: StickyNote },
                    { href: "/settings", label: t.navSettings, icon: Settings },
                  ].map(({ href, label, icon: Icon }) => (
                    <Link key={href} href={href} onClick={() => mobileMenu.current?.close()}
                      className="flex min-h-12 items-center gap-3 px-2 font-semibold"><Icon size={18} />{label}</Link>
                  ))}
                  <button type="button" onClick={toggleLanguage} className="min-h-12 w-full text-left px-2 font-semibold">
                    {language === "id" ? "Bahasa: Indonesia (ID / EN)" : "Language: English (ID / EN)"}
                  </button>
                </nav>
              </dialog>
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <main className="flex-1 px-3 py-4 sm:px-6 sm:py-5 lg:px-8 min-w-0">
          <div className="mx-auto max-w-5xl min-w-0">{children}</div>
        </main>
      </div>

      {/* MOBILE BOTTOM NAVIGATION — Kawaii Neobrutalist 5-Tab Bar */}
      <nav className="fixed bottom-0 inset-x-0 z-30 border-t-[2.5px] border-d2-dark bg-white px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] lg:hidden shadow-[0_-4px_0_#141414]">
        <div className="grid grid-cols-5 gap-1 items-center max-w-md mx-auto">
          <Link
            href="/dashboard"
            prefetch={true}
            className={cn(
              "flex flex-col items-center justify-center py-1 rounded-xl text-[11px] font-extrabold transition active:scale-90 touch-manipulation select-none",
              pathname === "/dashboard"
                ? "text-d2-dark font-black"
                : "text-d2-muted hover:text-d2-dark"
            )}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/mascots/capy-orange-hug.png"
              alt="Home"
              className={cn(
                "h-6 w-6 object-contain select-none transition-transform",
                pathname === "/dashboard" && "scale-110 drop-shadow-sm"
              )}
            />
            <span
              className={cn(
                "mt-0.5 leading-tight",
                pathname === "/dashboard" && "underline decoration-2"
              )}
            >
              {t.bottomHome}
            </span>
          </Link>

          <Link
            href="/budget"
            prefetch={true}
            className={cn(
              "flex flex-col items-center justify-center py-1 rounded-xl text-[11px] font-extrabold transition active:scale-90 touch-manipulation select-none",
              pathname.startsWith("/budget") || pathname.startsWith("/savings")
                ? "text-d2-dark font-black"
                : "text-d2-muted hover:text-d2-dark"
            )}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/mascots/capy-frog-rain.png"
              alt="Budget"
              className={cn(
                "h-6 w-6 object-contain select-none transition-transform",
                (pathname.startsWith("/budget") ||
                  pathname.startsWith("/savings")) &&
                  "scale-110 drop-shadow-sm"
              )}
            />
            <span
              className={cn(
                "mt-0.5 leading-tight",
                (pathname.startsWith("/budget") ||
                  pathname.startsWith("/savings")) &&
                  "underline decoration-2"
              )}
            >
              {t.bottomBudget}
            </span>
          </Link>

          <Link
            href="/transactions/new"
            prefetch={true}
            className="flex flex-col items-center justify-center -mt-5 active:scale-95 touch-manipulation select-none"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border-[2.5px] border-d2-dark bg-d2-butter text-d2-dark shadow-neo-sm transition active:translate-y-0.5">
              <Plus size={24} strokeWidth={3} />
            </div>
            <span className="mt-1 text-[10px] font-black text-d2-dark">
              {t.bottomCatat}
            </span>
          </Link>

          <Link
            href="/transactions"
            prefetch={true}
            className={cn(
              "flex flex-col items-center justify-center py-1 rounded-xl text-[11px] font-extrabold transition active:scale-90 touch-manipulation select-none",
              pathname.startsWith("/transactions") &&
                pathname !== "/transactions/new"
                ? "text-d2-dark font-black"
                : "text-d2-muted hover:text-d2-dark"
            )}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/mascots/capy-fries-snack.png"
              alt="Transaksi"
              className={cn(
                "h-6 w-6 object-contain select-none transition-transform",
                pathname.startsWith("/transactions") &&
                  pathname !== "/transactions/new" &&
                  "scale-110 drop-shadow-sm"
              )}
            />
            <span
              className={cn(
                "mt-0.5 leading-tight",
                pathname.startsWith("/transactions") &&
                  pathname !== "/transactions/new" &&
                  "underline decoration-2"
              )}
            >
              {t.bottomTransaksi}
            </span>
          </Link>

          <Link
            href="/statistics"
            prefetch={true}
            className={cn(
              "flex flex-col items-center justify-center py-1 rounded-xl text-[11px] font-extrabold transition active:scale-90 touch-manipulation select-none",
              pathname.startsWith("/statistics")
                ? "text-d2-dark font-black"
                : "text-d2-muted hover:text-d2-dark"
            )}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/mascots/capy-laptop.png"
              alt="Report"
              className={cn(
                "h-6 w-6 object-contain select-none transition-transform",
                pathname.startsWith("/statistics") &&
                  "scale-110 drop-shadow-sm"
              )}
            />
            <span
              className={cn(
                "mt-0.5 leading-tight",
                pathname.startsWith("/statistics") &&
                  "underline decoration-2"
              )}
            >
              {t.bottomReport}
            </span>
          </Link>
        </div>
      </nav>

      {/* FLOATING TOAST NOTIFICATION */}
      {toast && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-[9999] max-w-sm sm:max-w-md w-[92%] animate-in slide-in-from-top-4 fade-in duration-300">
          <div
            className={cn(
              "flex items-center gap-3 rounded-2xl border-[2.5px] border-d2-dark p-3.5 sm:p-4 shadow-neo-lg text-xs sm:text-sm font-black transition-all",
              toast.type === "success" && "bg-d2-mint text-d2-dark",
              toast.type === "info" && "bg-d2-butter text-d2-dark",
              toast.type === "error" && "bg-d2-coral-light text-d2-dark"
            )}
          >
            <CapyMiniIcon
              variant={
                toast.type === "success"
                  ? "cool"
                  : toast.type === "error"
                  ? "frog"
                  : "wave"
              }
              size={26}
              className="shrink-0"
            />
            <span className="flex-1 leading-snug">{toast.message}</span>
            <button
              type="button"
              onClick={hideToast}
              className="flex h-7 w-7 items-center justify-center rounded-xl border-2 border-d2-dark bg-white text-d2-dark hover:bg-d2-cream shadow-neo-sm shrink-0 transition"
            >
              <X size={15} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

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
  Home,
  LayoutDashboard,
  Menu,
  Mic,
  LogOut,
  Palette,
  PiggyBank,
  Plus,
  Radio,
  ScanLine,
  Settings,
  Sparkles,
  StickyNote,
  Target,
  User,
  UserPlus,
  Wallet,
  X,
} from "lucide-react";
import {
  BrandLogo,
  CapyMiniIcon,
  PartnerAvatar,
} from "@/components/ui/BrandLogo";
import { CapyLoadingScreen } from "@/components/ui/CapyLoadingScreen";
import { CapyNavIcon } from "@/components/ui/CapyNavIcon";
import { AppLockOverlay } from "@/components/ui/AppLockOverlay";
import { VoiceTransactionModal } from "@/components/transactions/VoiceTransactionModal";
import { useCoupleWorkspace } from "@/hooks/useCoupleWorkspace";
import { useDesignTheme } from "@/hooks/useDesignTheme";
import { useLanguage } from "@/hooks/useLanguage";
import { cn } from "@/utils/cn";

export function AppShell({ children }: { children: React.ReactNode }) {
  const mobileMenu = React.useRef<HTMLDialogElement>(null);
  const [isVoiceOpen, setIsVoiceOpen] = React.useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { language, toggleLanguage, t } = useLanguage();
  const { theme, isCreso, isJoy, setTheme, toggleTheme } = useDesignTheme();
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
      capySrc: "/mascots/capy-couple-boba-new.png",
      capyAlt: "Couple Tracker Home",
      capyKind: "home" as const,
    },
    {
      href: "/statistics",
      label: t.navReport,
      icon: BarChart3,
      capySrc: "/mascots/nav-capy-strip.png",
      capyAlt: "Capy Laptop Report",
      capyKind: "report" as const,
    },
    {
      href: "/transactions",
      label: t.navTransactions,
      icon: ArrowLeftRight,
      capySrc: "/mascots/nav-capy-strip.png",
      capyAlt: "Capy Transaksi Belanja",
      capyKind: "transactions" as const,
    },
    {
      href: "/budget",
      label: t.navBudget,
      icon: Target,
      capySrc: "/mascots/nav-capy-strip.png",
      capyAlt: "Capy Budget Payung Kodok",
      capyKind: "budget" as const,
    },
    {
      href: "/savings",
      label: t.navSavings,
      icon: PiggyBank,
      capySrc: "/mascots/onboarding-goals.png",
      capyAlt: "Capy Dream Planner Pelampung",
    },
    {
      href: "/notes",
      label: language === "id" ? "Catatan" : "Notes",
      icon: StickyNote,
      capySrc: "/mascots/capy-boba-sip.png",
      capyAlt: "Catatan Pribadi",
    },
    {
      href: "/invite",
      label: t.navInvite,
      icon: UserPlus,
      capySrc: "/mascots/capy-couple-boba-new.png",
      capyAlt: "Capy Ruang Pasangan",
    },
    {
      href: "/settings",
      label: t.navSettings,
      icon: Settings,
      capySrc: "/icons/icon-192.png?v=4",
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
    <div
      className={cn(
        "min-h-[100dvh] flex flex-col lg:flex-row overflow-x-hidden",
        isCreso
          ? "creso-pinstripe text-[#0B0B0D]"
          : isJoy
          ? "bg-[#F7F5F2] text-[#29222E]"
          : "bg-d2-cream text-d2-dark"
      )}
    >
      <AppLockOverlay onSignOut={handleLogout} />
      {/* DESKTOP SIDEBAR */}
      <aside
        className={cn(
          "hidden lg:flex lg:w-72 lg:flex-col lg:fixed lg:inset-y-0 bg-white z-30",
          isCreso
            ? "border-r border-[#0B0B0D]/12"
            : "border-r-[2.5px] border-d2-dark"
        )}
      >
        <div
          className={cn(
            "p-6",
            isCreso
              ? "border-b border-[#0B0B0D]/10 bg-white"
              : "border-b-[2.5px] border-d2-dark bg-d2-cream"
          )}
        >
          <Link href="/dashboard">
            <BrandLogo size="md" />
          </Link>
        </div>

        {/* Couple Status Card */}
        <div className="px-5 pt-5">
          {couple ? (
            <div
              className={cn(
                "rounded-3xl p-4",
                isCreso
                  ? "border-[1.5px] border-[#0B0B0D] bg-[#CDFF00] shadow-[0_6px_18px_rgba(11,11,13,0.08)]"
                  : "border-[2.5px] border-d2-dark bg-d2-lavender shadow-neo-sm"
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold",
                    isCreso
                      ? "bg-[#0B0B0D] text-white"
                      : "bg-d2-mint text-d2-dark border-2 border-d2-dark"
                  )}
                >
                  <HeartHandshake size={12} />
                  {members.length === 2 ? t.coupleTerhubung : "1/2 Partner"}
                </span>
                <span
                  title={`Realtime: ${realtimeStatus}`}
                  className={cn(
                    "inline-flex items-center gap-1.5 text-[10px] font-black px-2.5 py-0.5 rounded-full text-white",
                    isCreso
                      ? "bg-[#FF2B7A]"
                      : "border-2 border-d2-dark bg-[#FF4D4D] shadow-neo-sm"
                  )}
                >
                  <span className="inline-flex rounded-full h-2 w-2 bg-white" />
                  <span>{t.live}</span>
                </span>
              </div>

              <p className="mt-2.5 font-display text-base font-black text-[#0B0B0D] truncate">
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
              className={cn(
                "block rounded-3xl p-4 transition hover:-translate-y-0.5",
                isCreso
                  ? "border-[1.5px] border-dashed border-[#0B0B0D] bg-[#CDFF00]/60"
                  : "border-[2.5px] border-dashed border-d2-dark bg-d2-butter shadow-neo-sm"
              )}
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
            className={cn(
              "flex w-full items-center gap-3 rounded-2xl py-3 px-4 font-display text-sm font-black transition hover:-translate-y-0.5 active:translate-y-0",
              isCreso
                ? "border-[1.5px] border-[#0B0B0D] bg-[#0B0B0D] text-[#CDFF00] shadow-[0_6px_16px_rgba(11,11,13,0.14)] hover:bg-[#1A1A20]"
                : "border-[2.5px] border-d2-dark bg-d2-coral text-white shadow-neo-sm hover:bg-d2-coral-dark"
            )}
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
            const NavIcon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={true}
                className={cn(
                  "group flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-extrabold transition active:scale-95 touch-manipulation select-none",
                  isCreso
                    ? isActive
                      ? "bg-[#2219E3] text-white shadow-[0_6px_16px_rgba(34,25,227,0.28)]"
                      : "text-[#4B5563] hover:bg-[#F5F6F8] hover:text-[#0B0B0D]"
                    : isActive
                    ? "border-[2.5px] border-d2-dark bg-d2-tosca-light text-d2-dark shadow-neo-sm"
                    : "border-2 border-transparent text-d2-muted hover:border-d2-dark/30 hover:bg-d2-cream hover:text-d2-dark"
                )}
              >
                {isCreso ? (
                  <div
                    className={cn(
                      "flex h-9 w-9 items-center justify-center rounded-xl shrink-0 transition-all",
                      isActive
                        ? "bg-white/15 text-white"
                        : "bg-[#F5F6F8] text-[#0B0B0D] group-hover:bg-[#CDFF00]/60"
                    )}
                  >
                    <NavIcon size={18} strokeWidth={2.2} />
                  </div>
                ) : (
                  <div
                    className={cn(
                      "flex h-9 w-9 items-center justify-center rounded-xl border-2 border-d2-dark shrink-0 overflow-hidden transition-all duration-200 group-hover:scale-105 group-hover:rotate-3",
                      isActive
                        ? "bg-white shadow-neo-sm"
                        : "bg-white/80 group-hover:bg-white"
                    )}
                  >
                    {"capyKind" in item && item.capyKind ? <CapyNavIcon kind={item.capyKind} className="h-7 w-7" /> : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={item.capySrc} alt={item.capyAlt} draggable={false} className="h-7 w-7 object-contain select-none" />
                    )}
                  </div>
                )}
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* User Footer */}
        <div
          className={cn(
            "p-4",
            isCreso
              ? "border-t border-[#0B0B0D]/10 bg-white"
              : "border-t-[2.5px] border-d2-dark bg-d2-cream"
          )}
        >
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
      <div className="flex-1 lg:pl-72 flex flex-col min-h-[100dvh] pb-28 lg:pb-12 min-w-0">
        {/* TOP HEADER (Mobile & Desktop) */}
        <header
          className={cn(
            "sticky top-0 z-20 px-3 py-2.5 sm:px-6 lg:px-8",
            isCreso
              ? "border-b border-[#0B0B0D]/10 bg-white/95 backdrop-blur-md"
              : isJoy
              ? "border-b border-[#ECE8E4] bg-[#F7F5F2]/95 backdrop-blur-md"
              : "border-b-[2.5px] border-d2-dark bg-d2-cream lg:bg-d2-cream/95 lg:backdrop-blur-md"
          )}
        >
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-2">
            <div className="flex items-center gap-2 lg:hidden min-w-0">
              {isJoy ? (
                <Link href="/settings" className="flex items-center gap-2.5 min-w-0">
                  <PartnerAvatar profile={profile} size="sm" showRing={false} />
                  <span className="font-display text-base font-black text-[#29222E] truncate">
                    Halo, {profile.full_name.split(" ")[0]}!
                  </span>
                </Link>
              ) : (
                <Link href="/dashboard" className="shrink-0">
                  <BrandLogo size="sm" />
                </Link>
              )}
            </div>

            <div className="hidden lg:flex items-center gap-2 text-xs font-extrabold text-d2-dark">
              <BrandLogo size="sm" />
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

              {/* 3-Mode Theme Switcher Pill (Classic | Neo | Joy) */}
              <div
                role="group"
                aria-label="Pilih gaya desain"
                className={cn(
                  "inline-flex items-center rounded-full p-0.5 transition-all",
                  isCreso
                    ? "border-[1.5px] border-[#0B0B0D] bg-[#F3F4F6]"
                    : isJoy
                    ? "border border-black/10 bg-white shadow-sm"
                    : "border-2 border-d2-dark bg-white shadow-neo-sm"
                )}
              >
                <button
                  type="button"
                  onClick={() => setTheme("classic")}
                  className={cn(
                    "rounded-full px-2 py-1 text-[10px] sm:text-[11px] font-black transition-all",
                    theme === "classic"
                      ? "bg-d2-coral text-white shadow-sm"
                      : "text-[#6B7280] hover:text-[#0B0B0D]"
                  )}
                >
                  Classic
                </button>
                <button
                  type="button"
                  onClick={() => setTheme("creso")}
                  className={cn(
                    "rounded-full px-2 py-1 text-[10px] sm:text-[11px] font-black transition-all",
                    theme === "creso"
                      ? "bg-[#2219E3] text-[#CDFF00] shadow-sm"
                      : "text-[#6B7280] hover:text-[#0B0B0D]"
                  )}
                >
                  Neo
                </button>
                <button
                  type="button"
                  onClick={() => setTheme("joy")}
                  className={cn(
                    "rounded-full px-2 py-1 text-[10px] sm:text-[11px] font-black transition-all",
                    theme === "joy"
                      ? "bg-[#F6C945] text-[#1A1A22] shadow-sm"
                      : "text-[#6B7280] hover:text-[#0B0B0D]"
                  )}
                >
                  Joy
                </button>
              </div>

              {/* Language Switcher Pill */}
              <button
                type="button"
                onClick={toggleLanguage}
                title={language === "id" ? "Switch to English" : "Ganti ke Bahasa Indonesia"}
                className={cn(
                  "hidden lg:inline-flex items-center justify-center gap-1 rounded-full px-2.5 py-1 text-xs font-black transition active:translate-y-0.5",
                  isCreso
                    ? "border border-[#0B0B0D]/15 bg-white text-[#0B0B0D] hover:bg-[#F5F6F8]"
                    : "border-2 border-d2-dark bg-white text-d2-dark shadow-neo-sm hover:bg-d2-butter"
                )}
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
                  "inline-flex items-center justify-center gap-1.5 rounded-full h-11 w-11 lg:h-auto lg:w-auto lg:px-3 lg:py-1 text-xs font-extrabold transition",
                  isCreso
                    ? isPrivacyMode
                      ? "border-[1.5px] border-[#0B0B0D] bg-[#CDFF00] text-[#0B0B0D]"
                      : "border border-[#0B0B0D]/15 bg-white text-[#0B0B0D] hover:bg-[#F5F6F8]"
                    : cn(
                        "border-2 border-d2-dark shadow-neo-sm",
                        isPrivacyMode
                          ? "bg-d2-butter text-d2-dark"
                          : "bg-white text-d2-dark hover:bg-d2-butter"
                      )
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
                  className={cn(
                    "hidden lg:inline-flex items-center gap-1.5 rounded-full px-2 py-1 sm:px-3 text-xs font-extrabold",
                    isCreso
                      ? "border border-[#0B0B0D]/15 bg-white text-[#0B0B0D]"
                      : "border-2 border-d2-dark bg-white text-d2-dark shadow-neo-sm"
                  )}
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
                className={cn(
                  "hidden lg:inline-flex h-8 w-8 items-center justify-center rounded-xl",
                  isCreso
                    ? "border border-[#0B0B0D]/15 bg-[#F5F6F8] text-[#0B0B0D] hover:bg-[#CDFF00]"
                    : "border-2 border-d2-dark bg-d2-butter"
                )}>
                <StickyNote size={15} />
              </Link>
              <button type="button" aria-haspopup="dialog" onClick={() => mobileMenu.current?.showModal()}
                className={cn(
                  "inline-flex lg:hidden h-11 items-center gap-2 rounded-xl px-3 text-sm font-bold",
                  isCreso
                    ? "border border-[#0B0B0D]/15 bg-white text-[#0B0B0D]"
                    : "border-2 border-d2-dark bg-white"
                )}>
                <Menu size={18} /> Menu
              </button>
              <dialog ref={mobileMenu} aria-labelledby="mobile-menu-title"
                className={cn(
                  "m-auto w-[min(92vw,24rem)] rounded-[28px] p-5 backdrop:bg-black/45",
                  isCreso
                    ? "border-[1.5px] border-[#0B0B0D] bg-white text-[#0B0B0D] shadow-2xl"
                    : "border-2 border-d2-dark bg-d2-cream text-d2-dark shadow-neo-lg"
                )}
                onClick={event => { if (event.target === event.currentTarget) mobileMenu.current?.close(); }}>
                {/* Header */}
                <div className="flex items-center justify-between gap-3 pb-4 border-b border-black/10">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <PartnerAvatar profile={profile} size="sm" />
                    <div className="min-w-0">
                      <h2 id="mobile-menu-title" className="font-display text-base font-black truncate leading-tight">
                        {profile.full_name}
                      </h2>
                      <p className="text-[11px] font-bold text-[#6B7280] truncate">
                        {couple?.name || "Melodi Tracker"}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label={language === "id" ? "Tutup menu" : "Close menu"}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F3F4F6] text-[#0B0B0D] hover:bg-[#E5E7EB] transition shrink-0"
                    onClick={() => mobileMenu.current?.close()}
                  >
                    <X size={18} />
                  </button>
                </div>

                {/* 2x2 Bento Quick Menu Grid (Catatan swapped before Tabungan) */}
                <nav className="mt-4 grid grid-cols-2 gap-2.5">
                  <Link
                    href="/notes"
                    onClick={() => mobileMenu.current?.close()}
                    className="flex flex-col gap-2 rounded-2xl border border-[#0B0B0D]/12 bg-[#F8F9FB] p-3.5 transition hover:border-[#0B0B0D] active:scale-[0.98]"
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#A97BFF] text-white">
                      <StickyNote size={18} />
                    </span>
                    <span className="font-display text-xs font-black text-[#0B0B0D]">
                      {language === "id" ? "Catatan" : "Notes"}
                    </span>
                  </Link>

                  <Link
                    href="/savings"
                    onClick={() => mobileMenu.current?.close()}
                    className="flex flex-col gap-2 rounded-2xl border border-[#0B0B0D]/12 bg-[#F8F9FB] p-3.5 transition hover:border-[#0B0B0D] active:scale-[0.98]"
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FF2B7A] text-white">
                      <PiggyBank size={18} />
                    </span>
                    <span className="font-display text-xs font-black text-[#0B0B0D]">
                      {t.navSavings}
                    </span>
                  </Link>

                  <Link
                    href="/invite"
                    onClick={() => mobileMenu.current?.close()}
                    className="flex flex-col gap-2 rounded-2xl border border-[#0B0B0D]/12 bg-[#F8F9FB] p-3.5 transition hover:border-[#0B0B0D] active:scale-[0.98]"
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#CDFF00] text-[#0B0B0D] border border-[#0B0B0D]/20">
                      <UserPlus size={18} />
                    </span>
                    <span className="font-display text-xs font-black text-[#0B0B0D]">
                      {t.navInvite}
                    </span>
                  </Link>

                  <Link
                    href="/settings"
                    onClick={() => mobileMenu.current?.close()}
                    className="flex flex-col gap-2 rounded-2xl border border-[#0B0B0D]/12 bg-[#F8F9FB] p-3.5 transition hover:border-[#0B0B0D] active:scale-[0.98]"
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0B0B0D] text-white">
                      <Settings size={18} />
                    </span>
                    <span className="font-display text-xs font-black text-[#0B0B0D]">
                      {t.navSettings}
                    </span>
                  </Link>
                </nav>

                {/* Inline Preference Toggles */}
                <div className="mt-3 space-y-2 pt-3 border-t border-black/10">
                  <button
                    type="button"
                    onClick={() => {
                      toggleTheme();
                      mobileMenu.current?.close();
                    }}
                    className="flex w-full items-center justify-between rounded-2xl border border-[#0B0B0D]/12 bg-[#F8F9FB] px-3.5 py-2.5 text-xs font-extrabold transition hover:border-[#0B0B0D]"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Palette size={15} className="text-[#2219E3]" />
                      <span>Gaya Desain</span>
                    </span>
                    <span className="rounded-full bg-[#2219E3] px-2.5 py-0.5 text-[10px] font-black text-[#CDFF00]">
                      {isCreso ? "Melodi Neo" : "Classic"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={toggleLanguage}
                    className="flex w-full items-center justify-between rounded-2xl border border-[#0B0B0D]/12 bg-[#F8F9FB] px-3.5 py-2.5 text-xs font-extrabold transition hover:border-[#0B0B0D]"
                  >
                    <span>{language === "id" ? "Bahasa" : "Language"}</span>
                    <span className="rounded-full bg-white border border-black/15 px-2.5 py-0.5 text-[10px] font-black">
                      {language === "id" ? "🇮🇩 Indonesia" : "🇬🇧 English"}
                    </span>
                  </button>
                </div>
              </dialog>
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <main className="flex-1 px-3 py-4 sm:px-6 sm:py-5 lg:px-8 min-w-0">
          <div className="mx-auto max-w-5xl min-w-0">{children}</div>
        </main>
      </div>

      {/* MOBILE BOTTOM NAVIGATION */}
      {isJoy ? (
        /* MELODI JOY FLOATING WHITE PILL BOTTOM BAR WITH GOLDEN SCAN BUTTON */
        <nav className="fixed bottom-3 inset-x-0 z-30 px-4 pb-[env(safe-area-inset-bottom)] lg:hidden pointer-events-none">
          <div className="pointer-events-auto mx-auto flex max-w-sm items-center justify-between rounded-full bg-white/95 backdrop-blur-md px-3 py-2 text-[#1A1A22] shadow-[0_14px_34px_rgba(17,24,39,0.14)] border border-black/5">
            <Link
              href="/dashboard"
              prefetch={true}
              className={cn(
                "flex flex-col items-center justify-center rounded-full px-3 py-1.5 text-[10px] font-extrabold transition active:scale-90",
                pathname === "/dashboard"
                  ? "bg-[#F6C945] text-[#1A1A22]"
                  : "text-[#6B7280]"
              )}
            >
              <Home size={18} strokeWidth={2.2} />
              <span className="mt-0.5 leading-none">Beranda</span>
            </Link>

            <Link
              href="/budget"
              prefetch={true}
              className={cn(
                "flex flex-col items-center justify-center rounded-full px-2.5 py-1.5 text-[10px] font-extrabold transition active:scale-90",
                pathname.startsWith("/budget") || pathname.startsWith("/savings")
                  ? "bg-[#F6C945] text-[#1A1A22]"
                  : "text-[#6B7280]"
              )}
            >
              <PiggyBank size={18} strokeWidth={2.2} />
              <span className="mt-0.5 leading-none">Rencana</span>
            </Link>

            <Link
              href="/transactions/new?scan=1"
              prefetch={true}
              aria-label="Scan Struk atau QR"
              className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F6C945] text-[#1A1A22] shadow-[0_6px_16px_rgba(246,201,69,0.45)] transition hover:scale-105 active:scale-90"
            >
              <ScanLine size={22} strokeWidth={2.4} />
            </Link>

            <Link
              href="/transactions"
              prefetch={true}
              className={cn(
                "flex flex-col items-center justify-center rounded-full px-2.5 py-1.5 text-[10px] font-extrabold transition active:scale-90",
                pathname.startsWith("/transactions") && pathname !== "/transactions/new"
                  ? "bg-[#F6C945] text-[#1A1A22]"
                  : "text-[#6B7280]"
              )}
            >
              <Wallet size={18} strokeWidth={2.2} />
              <span className="mt-0.5 leading-none">Dompet</span>
            </Link>

            <Link
              href="/settings"
              prefetch={true}
              className={cn(
                "flex flex-col items-center justify-center rounded-full px-2.5 py-1.5 text-[10px] font-extrabold transition active:scale-90",
                pathname.startsWith("/settings")
                  ? "bg-[#F6C945] text-[#1A1A22]"
                  : "text-[#6B7280]"
              )}
            >
              <User size={18} strokeWidth={2.2} />
              <span className="mt-0.5 leading-none">Profil</span>
            </Link>
          </div>
        </nav>
      ) : isCreso ? (
        /* CRESO FLOATING COBALT-BLUE PILL BOTTOM BAR */
        <nav className="fixed bottom-3 inset-x-0 z-30 px-4 pb-[env(safe-area-inset-bottom)] lg:hidden pointer-events-none">
          <div className="pointer-events-auto mx-auto flex max-w-sm items-center justify-between rounded-full bg-[#2219E3] px-4 py-2.5 text-white shadow-[0_14px_32px_rgba(34,25,227,0.38)]">
            <Link
              href="/dashboard"
              prefetch={true}
              aria-label={t.bottomHome}
              className={cn(
                "relative flex h-11 w-11 items-center justify-center rounded-full transition active:scale-90",
                pathname === "/dashboard"
                  ? "bg-white/15 text-[#CDFF00]"
                  : "text-white/80 hover:text-white"
              )}
            >
              <Wallet size={21} strokeWidth={2.1} />
              {pathname === "/dashboard" && (
                <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-[#FF2B7A]" />
              )}
            </Link>

            <Link
              href="/budget"
              prefetch={true}
              aria-label={t.bottomBudget}
              className={cn(
                "relative flex h-11 w-11 items-center justify-center rounded-full transition active:scale-90",
                pathname.startsWith("/budget") || pathname.startsWith("/savings")
                  ? "bg-white/15 text-[#CDFF00]"
                  : "text-white/80 hover:text-white"
              )}
            >
              <Target size={21} strokeWidth={2.1} />
              {(pathname.startsWith("/budget") || pathname.startsWith("/savings")) && (
                <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-[#FF2B7A]" />
              )}
            </Link>

            <Link
              href="/transactions/new"
              prefetch={true}
              aria-label={t.bottomCatat}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-[#CDFF00] text-[#0B0B0D] border-[1.5px] border-[#0B0B0D] shadow-md transition active:scale-90"
            >
              <Plus size={22} strokeWidth={2.8} />
            </Link>

            <Link
              href="/transactions"
              prefetch={true}
              aria-label={t.bottomTransaksi}
              className={cn(
                "relative flex h-11 w-11 items-center justify-center rounded-full transition active:scale-90",
                pathname.startsWith("/transactions") && pathname !== "/transactions/new"
                  ? "bg-white/15 text-[#CDFF00]"
                  : "text-white/80 hover:text-white"
              )}
            >
              <ArrowLeftRight size={21} strokeWidth={2.1} />
              {pathname.startsWith("/transactions") && pathname !== "/transactions/new" && (
                <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-[#FF2B7A]" />
              )}
            </Link>

            <Link
              href="/statistics"
              prefetch={true}
              aria-label={t.bottomReport}
              className={cn(
                "relative flex h-11 w-11 items-center justify-center rounded-full transition active:scale-90",
                pathname.startsWith("/statistics")
                  ? "bg-white/15 text-[#CDFF00]"
                  : "text-white/80 hover:text-white"
              )}
            >
              <BarChart3 size={21} strokeWidth={2.1} />
              {pathname.startsWith("/statistics") && (
                <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-[#FF2B7A]" />
              )}
            </Link>
          </div>
        </nav>
      ) : (
        /* CLASSIC KAWAII NEOBRUTALIST 5-TAB BAR */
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
              <CapyNavIcon kind="home" className={pathname === "/dashboard" ? "scale-110" : ""} />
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
              <CapyNavIcon kind="budget" className={pathname.startsWith("/budget") || pathname.startsWith("/savings") ? "scale-110" : ""} />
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
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border-[2.5px] border-d2-dark bg-d2-tosca text-d2-dark shadow-neo-sm transition active:translate-y-0.5">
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
              <CapyNavIcon kind="transactions" className={pathname.startsWith("/transactions") && pathname !== "/transactions/new" ? "scale-110" : ""} />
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
              <CapyNavIcon kind="report" className={pathname.startsWith("/statistics") ? "scale-110" : ""} />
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
      )}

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
      {/* FLOATING VOICE QUICK-LOG MIC BUTTON (Melodi Joy) */}
      {isJoy && (
        <button
          type="button"
          onClick={() => setIsVoiceOpen(true)}
          aria-label="Catat cepat pakai suara"
          title="Catat Cepat Pakai Suara"
          className="fixed right-4 bottom-24 lg:bottom-8 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-[#1A1A22] text-[#F6C945] border-2 border-[#F6C945]/40 shadow-[0_10px_24px_rgba(26,26,34,0.35)] transition hover:scale-105 active:scale-90"
        >
          <Mic size={22} />
        </button>
      )}

      <VoiceTransactionModal
        isOpen={isVoiceOpen}
        onClose={() => setIsVoiceOpen(false)}
      />
    </div>
  );
}

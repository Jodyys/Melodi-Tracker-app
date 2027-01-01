"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { format } from "date-fns";
import {
  Calendar,
  CheckCircle2,
  Database,
  HeartHandshake,
  LogOut,
  Save,
  ShieldCheck,
  Tags,
  User,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import {
  CAPY_AVATAR_PRESETS,
  PartnerAvatar,
} from "@/components/ui/BrandLogo";
import { CoralPageHeader, NeoCard } from "@/components/ui/NeoDesignSystem";
import { CategoryManagerModal } from "@/components/categories/CategoryManagerModal";
import { DeleteConfirmationModal } from "@/components/ui/DeleteConfirmationModal";
import { PwaInstallBanner } from "@/components/ui/PwaInstallBanner";
import { WidgetPhotoSettingsCard } from "@/components/settings/WidgetPhotoSettingsCard";
import { SecurityAndReminderCard } from "@/components/settings/SecurityAndReminderCard";
import { DesignThemeSettingsCard } from "@/components/settings/DesignThemeSettingsCard";
import { useCoupleWorkspace } from "@/hooks/useCoupleWorkspace";
import { useLanguage } from "@/hooks/useLanguage";
import { AVATAR_PALETTE, cn } from "@/utils/cn";

export default function SettingsPage() {
  const {
    profile,
    couple,
    members,
    realtimeStatus,
    isLiveSupabase,
    saveProfile,
    saveCoupleDetails,
    leaveWorkspace,
    signOut,
  } = useCoupleWorkspace();

  const { language, t } = useLanguage();
  const [fullName, setFullName] = useState<string>("");
  const [avatarColor, setAvatarColor] = useState<string>("#5CE18B");
  const [avatarEmoji, setAvatarEmoji] = useState<string>("capy:box1");
  const [coupleName, setCoupleName] = useState<string>("");
  const [anniversaryDate, setAnniversaryDate] = useState<string>(() =>
    format(new Date(), "yyyy-MM-dd")
  );

  const [isSavingProfile, setIsSavingProfile] = useState<boolean>(false);
  const [isSavingCouple, setIsSavingCouple] = useState<boolean>(false);
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState<boolean>(false);
  const [isLeavingWorkspace, setIsLeavingWorkspace] = useState<boolean>(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name);
      setAvatarColor(profile.avatar_color);
      setAvatarEmoji(profile.avatar_emoji);
    }
  }, [profile]);

  useEffect(() => {
    if (couple) {
      setCoupleName(couple.name);
      setAnniversaryDate(
        couple.anniversary_date || format(new Date(), "yyyy-MM-dd")
      );
    }
  }, [couple]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setBannerMessage(null);
    setErrorMessage(null);
    setIsSavingProfile(true);
    try {
      await saveProfile({
        full_name: fullName,
        avatar_color: avatarColor,
        avatar_emoji: avatarEmoji,
      });
      setBannerMessage("Profil pribadimu berhasil diperbarui! 💖");
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Gagal memperbarui profil."
      );
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleSaveCouple = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couple) return;
    setBannerMessage(null);
    setErrorMessage(null);
    setIsSavingCouple(true);
    try {
      await saveCoupleDetails({
        name: coupleName,
        anniversary_date: anniversaryDate || null,
      });
      setBannerMessage("Pengaturan couple workspace berhasil disimpan! ✨");
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Gagal memperbarui pengaturan couple workspace."
      );
    } finally {
      setIsSavingCouple(false);
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <CoralPageHeader
          title={t.navSettings}
          subtitle={language === "en" ? "Customize Capybara avatars, couple workspace, and account security" : "Kustomisasi avatar Capybara, ruang pasangan, dan keamanan akun"}
          backHref="/dashboard"
          backLabel={t.kembali}
        />

        {bannerMessage && (
          <div className="rounded-2xl border-2 border-d2-dark bg-d2-mint p-4 text-sm font-black text-d2-dark flex items-center gap-2 shadow-neo-sm">
            <CheckCircle2 size={18} />
            <span>{bannerMessage}</span>
          </div>
        )}

        {errorMessage && (
          <div className="rounded-2xl border-2 border-d2-dark bg-d2-coral-light p-4 text-sm font-black text-d2-dark shadow-neo-sm">
            {errorMessage}
          </div>
        )}

        <DesignThemeSettingsCard />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Personal Profile Editor */}
          <div className="lg:col-span-6">
            <NeoCard className="p-6">
              <form onSubmit={handleSaveProfile} className="space-y-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl border-2 border-d2-dark bg-d2-lavender shadow-neo-sm">
                    <User size={18} />
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-black text-d2-dark">
                      Profil Pribadi
                    </h2>
                    <p className="text-xs font-bold text-d2-muted">
                      Tampil di layar kamu dan pasanganmu
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl border-2 border-d2-dark bg-d2-cream p-4 flex items-center justify-between gap-3 shadow-neo-sm">
                  <div className="flex items-center gap-4 min-w-0">
                    <PartnerAvatar
                      profile={{
                        full_name: fullName,
                        avatar_color: avatarColor,
                        avatar_emoji: avatarEmoji,
                      }}
                      size="lg"
                    />
                    <div className="min-w-0">
                      <p className="font-display text-base font-black text-d2-dark truncate">
                        {fullName || "Partner"}
                      </p>
                      <p className="text-xs font-bold text-d2-muted truncate">
                        {profile?.email}
                      </p>
                    </div>
                  </div>
                  <label className="shrink-0 cursor-pointer inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-d2-dark bg-white px-3 py-1.5 text-[11px] font-black text-d2-dark hover:bg-d2-butter transition active:scale-95">
                    <span>📷 Foto Sendiri</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = (ev) => {
                          const img = new Image();
                          img.onload = () => {
                            const size = 256;
                            const canvas = document.createElement("canvas");
                            canvas.width = size;
                            canvas.height = size;
                            const ctx = canvas.getContext("2d");
                            if (!ctx) return;
                            const minSide = Math.min(img.width, img.height);
                            const sx = (img.width - minSide) / 2;
                            const sy = (img.height - minSide) / 2;
                            ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
                            const dataUrl = canvas.toDataURL("image/jpeg", 0.78);
                            setAvatarEmoji(dataUrl);
                            setBannerMessage("Foto profil siap! Klik Simpan Profil untuk menerapkan.");
                          };
                          img.src = ev.target?.result as string;
                        };
                        reader.readAsDataURL(file);
                      }}
                    />
                  </label>
                </div>

                <div>
                  <label className="block text-xs font-black uppercase tracking-wider text-d2-muted mb-1.5">
                    Nama Lengkap / Panggilan Sayang
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full rounded-2xl border-2 border-d2-dark bg-white px-4 py-3 text-sm font-extrabold text-d2-dark focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-black uppercase tracking-wider text-d2-muted mb-2">
                    Warna Latar Avatar
                  </label>
                  <div className="flex flex-wrap gap-2.5">
                    {AVATAR_PALETTE.map((item) => (
                      <button
                        key={item.hex}
                        type="button"
                        onClick={() => setAvatarColor(item.hex)}
                        style={{ backgroundColor: item.hex }}
                        className={cn(
                          "h-8 w-8 rounded-full border-2 transition",
                          avatarColor === item.hex
                            ? "border-d2-dark scale-110 shadow-neo-sm"
                            : "border-d2-dark/30 opacity-75 hover:opacity-100"
                        )}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black uppercase tracking-wider text-d2-muted mb-2">
                    Koleksi Avatar Capybara Spesial
                  </label>
                  <div className="grid grid-cols-3 sm:grid-cols-3 gap-3">
                    {CAPY_AVATAR_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => setAvatarEmoji(preset.id)}
                        title={preset.label}
                        className={cn(
                          "group flex flex-col items-center justify-center rounded-2xl border-2 p-2.5 transition",
                          avatarEmoji === preset.id
                            ? "border-d2-dark bg-d2-butter shadow-neo-sm scale-[1.03]"
                            : "border-d2-dark/20 bg-white hover:bg-d2-cream"
                        )}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={preset.src}
                          alt={preset.label}
                          className="h-14 w-14 object-contain object-bottom select-none"
                        />
                        <span className="mt-1.5 text-xs font-black text-d2-dark">
                          {preset.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSavingProfile}
                  className="inline-flex items-center gap-2 rounded-2xl border-[2.5px] border-d2-dark bg-d2-dark px-5 py-3 font-display text-sm font-black text-white shadow-neo-sm transition hover:-translate-y-0.5 disabled:opacity-50"
                >
                  <Save size={16} />
                  <span>
                    {isSavingProfile ? "Menyimpan..." : "Simpan Profil"}
                  </span>
                </button>
              </form>
            </NeoCard>
          </div>

          {/* Couple Workspace Settings & Security Info */}
          <div className="lg:col-span-6 space-y-6">
            <NeoCard className="p-6">
              <div className="flex items-center gap-3 mb-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl border-2 border-d2-dark bg-d2-butter shadow-neo-sm">
                  <HeartHandshake size={18} />
                </div>
                <div>
                  <h2 className="font-display text-lg font-black text-d2-dark">
                    Pengaturan Couple Workspace
                  </h2>
                  <p className="text-xs font-bold text-d2-muted">
                    Mata Uang Default: Rupiah Indonesia (IDR)
                  </p>
                </div>
              </div>

              {couple ? (
                <form onSubmit={handleSaveCouple} className="space-y-4">
                  <div>
                    <label className="block text-xs font-black uppercase tracking-wider text-d2-muted mb-1.5">
                      Nama Workspace Pasangan
                    </label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      value={coupleName}
                      onChange={(e) => setCoupleName(e.target.value)}
                      className="w-full rounded-2xl border-2 border-d2-dark bg-white px-4 py-3 text-sm font-extrabold text-d2-dark focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-black uppercase tracking-wider text-d2-muted mb-1.5">
                      Tanggal Jadian / Anniversary
                    </label>
                    <div className="flex items-center rounded-2xl border-2 border-d2-dark bg-white px-3.5 py-3 shadow-neo-sm">
                      <Calendar
                        size={17}
                        className="text-d2-coral mr-2.5 shrink-0"
                      />
                      <input
                        type="date"
                        value={anniversaryDate}
                        onChange={(e) => setAnniversaryDate(e.target.value)}
                        className="w-full bg-transparent text-sm font-extrabold text-d2-dark focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <button
                      type="submit"
                      disabled={isSavingCouple}
                      className="inline-flex items-center gap-2 rounded-2xl border-2 border-d2-dark bg-d2-mint px-5 py-3 font-display text-sm font-black text-d2-dark shadow-neo-sm transition hover:-translate-y-0.5 disabled:opacity-50"
                    >
                      <Save size={16} />
                      <span>
                        {isSavingCouple
                          ? "Memperbarui..."
                          : "Update Workspace"}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsLeaveModalOpen(true)}
                      className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-d2-dark bg-d2-coral-light px-4 py-2.5 text-xs font-black text-d2-dark"
                    >
                      <LogOut size={14} />
                      <span>Keluar Workspace</span>
                    </button>
                  </div>
                </form>
              ) : (
                <div className="rounded-2xl border-2 border-dashed border-d2-dark bg-d2-cream p-5 text-center">
                  <p className="font-display text-sm font-black text-d2-dark">
                    Belum terhubung ke couple workspace
                  </p>
                  <p className="mt-1 text-xs font-bold text-d2-muted">
                    Buat workspace baru atau masukkan kode undangan pasanganmu.
                  </p>
                  <Link
                    href="/invite"
                    className="mt-4 inline-flex items-center gap-2 rounded-2xl border-2 border-d2-dark bg-d2-butter px-4 py-2.5 text-xs font-black text-d2-dark shadow-neo-sm"
                  >
                    Buka Pengaturan Pasangan
                  </Link>
                </div>
              )}
            </NeoCard>

            {/* Redesigned: Custom Category Management Action Card */}
            <div className="rounded-3xl border-[1.5px] border-d2-dark bg-white p-5 shadow-neo-sm flex items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-d2-dark/20 bg-d2-butter-light p-1.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/mascots/category-manager-capy.png" alt="" className="h-full w-full object-contain" />
                </div>
                <div className="min-w-0">
                  <h2 className="font-display text-base font-black text-d2-dark truncate">
                    Kategori Keuangan
                  </h2>
                  <p className="text-xs font-semibold text-d2-muted truncate">
                    Custom nama, stiker Capybara &amp; warna
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCategoryModalOpen(true)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border-[1.5px] border-d2-dark bg-d2-butter px-3.5 py-2 text-xs font-black text-d2-dark transition hover:scale-[1.02] active:scale-95"
              >
                <Tags size={14} />
                <span>Kelola</span>
              </button>
            </div>
          </div>
        </div>

        {/* Redesigned: Lower Settings Bento Grid (Widget, Security, System & Account) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-6 space-y-5">
            <WidgetPhotoSettingsCard />
            <SecurityAndReminderCard />
          </div>

          <div className="lg:col-span-6 space-y-5">
            {/* Compact System & Realtime Bento Card */}
            <NeoCard className="p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-d2-mint text-d2-dark border border-d2-dark/20">
                    <ShieldCheck size={17} />
                  </span>
                  <div>
                    <h2 className="font-display text-base font-black text-d2-dark leading-tight">
                      Status Sistem &amp; Sinkronisasi
                    </h2>
                    <p className="text-[11px] font-semibold text-d2-muted">
                      RLS aktif &amp; sinkronisasi real-time
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-extrabold text-emerald-700 border border-emerald-200">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  {realtimeStatus}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-2xl border border-d2-dark/15 bg-d2-cream p-3">
                  <p className="text-[10px] font-bold uppercase text-d2-muted flex items-center gap-1">
                    <Database size={11} /> Database
                  </p>
                  <p className="mt-1 font-display text-xs font-black text-d2-dark truncate">
                    {isLiveSupabase ? "Supabase Live" : "Local Engine"}
                  </p>
                </div>
                <div className="rounded-2xl border border-d2-dark/15 bg-d2-cream p-3">
                  <p className="text-[10px] font-bold uppercase text-d2-muted">
                    Anggota Aktif
                  </p>
                  <p className="mt-1 font-display text-xs font-black text-d2-dark">
                    {members.length} / 2 Partner
                  </p>
                </div>
              </div>

              <PwaInstallBanner />

              {/* Sleek APK Update Row */}
              <a
                href="https://drive.google.com/drive/folders/1bbNliNtzupSFbVp_qQ5CvxcO09iXNrZa?usp=drive_link"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-3 rounded-2xl border-[1.5px] border-d2-dark bg-d2-mint p-3.5 transition hover:opacity-95 active:scale-[0.99]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/mascots/capy-heart-logo.png?v=4"
                    alt="Couple Tracker Android APK"
                    className="h-9 w-9 object-contain shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-display text-xs sm:text-sm font-black text-d2-dark truncate">
                      Update Melodi.apk
                    </p>
                    <p className="text-[11px] font-semibold text-d2-dark/75 truncate">
                      Download versi Android terbaru
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-white px-3 py-1 text-[11px] font-black text-d2-dark border border-d2-dark/20 shrink-0">
                  Drive ↗
                </span>
              </a>

              {/* Clean Sign Out Action */}
              <button
                type="button"
                onClick={() => signOut()}
                className="w-full flex items-center justify-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 py-3 px-4 text-xs font-black text-rose-600 transition hover:bg-rose-100 active:scale-[0.99]"
              >
                <LogOut size={15} />
                <span>Keluar dari Akun</span>
              </button>
            </NeoCard>
          </div>
        </div>
      </div>

      <CategoryManagerModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
      />

      <DeleteConfirmationModal
        isOpen={isLeaveModalOpen}
        title="Keluar dari Couple Workspace?"
        description="Kamu bisa terhubung kembali kapan saja nanti menggunakan kode undangan baru dari pasanganmu."
        confirmLabel="Ya, Keluar Workspace"
        isDeleting={isLeavingWorkspace}
        onCancel={() => setIsLeaveModalOpen(false)}
        onConfirm={async () => {
          setIsLeavingWorkspace(true);
          try {
            await leaveWorkspace();
            setIsLeaveModalOpen(false);
          } finally {
            setIsLeavingWorkspace(false);
          }
        }}
      />
    </AppShell>
  );
}

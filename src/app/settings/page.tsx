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

                <div className="rounded-2xl border-2 border-d2-dark bg-d2-cream p-4 flex items-center gap-4 shadow-neo-sm">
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

            {/* Custom Category Management Card */}
            <NeoCard className="p-6 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-d2-dark bg-d2-butter shadow-neo-sm p-1.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/mascots/category-manager-capy.png" alt="" className="h-full w-full object-contain" />
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-black text-d2-dark">
                      Kategori Keuangan Pasangan
                    </h2>
                    <p className="text-xs font-bold text-d2-muted">
                      Atur nama, stiker Capybara, dan warna kategori
                    </p>
                  </div>
                </div>
              </div>

              <p className="text-xs font-bold text-d2-dark/80 leading-relaxed">
                Kalian bisa menambah kategori custom (seperti Skincare, Kopi, Hobi), mengganti stiker Capybara lucu untuk tiap pos, atau menghapus kategori yang jarang digunakan.
              </p>

              <div>
                <button
                  type="button"
                  onClick={() => setIsCategoryModalOpen(true)}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-d2-dark bg-d2-butter py-3 px-4 text-xs font-black text-d2-dark shadow-neo-sm transition hover:-translate-y-0.5 active:translate-y-0"
                >
                  <Tags size={15} />
                  <span>Buka Kelola Kategori Capybara</span>
                </button>
              </div>
            </NeoCard>

            {/* Security & System Diagnostics */}
            <NeoCard className="p-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl border-2 border-d2-dark bg-d2-mint shadow-neo-sm">
                  <ShieldCheck size={18} />
                </div>
                <div>
                  <h2 className="font-display text-lg font-black text-d2-dark">
                    Diagnostik Keamanan &amp; Realtime
                  </h2>
                  <p className="text-xs font-bold text-d2-muted">
                    Row Level Security (RLS) &amp; Sinkronisasi Langsung
                  </p>
                </div>
              </div>

              <div className="space-y-2.5 text-xs font-bold">
                <div className="flex items-center justify-between rounded-xl border-2 border-d2-dark bg-d2-cream px-3.5 py-2.5">
                  <span className="flex items-center gap-2 text-d2-muted">
                    <Database size={14} />
                    Database Engine
                  </span>
                  <span className="font-black text-d2-dark">
                    {isLiveSupabase
                      ? "Supabase PostgreSQL (Live)"
                      : "Local Multi-Tab RLS Engine"}
                  </span>
                </div>

                <div className="flex items-center justify-between rounded-xl border-2 border-d2-dark bg-d2-cream px-3.5 py-2.5">
                  <span className="text-d2-muted">Status Kanal Realtime</span>
                  <span className="font-black text-d2-dark">
                    {realtimeStatus}
                  </span>
                </div>

                <div className="flex items-center justify-between rounded-xl border-2 border-d2-dark bg-d2-cream px-3.5 py-2.5">
                  <span className="text-d2-muted">Anggota Aktif Workspace</span>
                  <span className="font-black text-d2-dark">
                    {members.length} / 2 Maksimal
                  </span>
                </div>

                <div className="flex items-center justify-between rounded-xl border-2 border-d2-dark bg-d2-cream px-3.5 py-2.5">
                  <span className="text-d2-muted">Tipe Penyimpanan Nominal</span>
                  <span className="font-black text-d2-dark">
                    BIGINT (IDR Rupiah)
                  </span>
                </div>
              </div>

              <PwaInstallBanner />

              <WidgetPhotoSettingsCard />

              <SecurityAndReminderCard />

              <a
                href="https://drive.google.com/drive/folders/1bbNliNtzupSFbVp_qQ5CvxcO09iXNrZa?usp=drive_link"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-between gap-2.5 rounded-2xl border-[2.5px] border-d2-dark bg-d2-mint px-3.5 py-3 shadow-neo-sm transition-transform duration-75 active:scale-95"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/mascots/capy-heart-logo.png?v=4"
                    alt="Couple Tracker Android APK"
                    className="h-8 w-8 object-contain shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-display text-xs sm:text-sm font-black text-d2-dark truncate">
                      Update Couple Tracker.apk
                    </p>
                    <p className="text-[11px] font-bold text-d2-dark/80 truncate">
                      Download APK terbaru via Drive
                    </p>
                  </div>
                </div>
                <span className="rounded-xl border-2 border-d2-dark bg-white px-2.5 py-1 text-[11px] font-black text-d2-dark shrink-0 whitespace-nowrap">
                  Buka Drive ↗
                </span>
              </a>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => signOut()}
                  className="w-full flex items-center justify-center gap-2 rounded-2xl border-2 border-d2-dark bg-d2-coral-light py-3 px-4 text-xs font-black text-d2-dark shadow-neo-sm transition hover:-translate-y-0.5"
                >
                  <LogOut size={15} />
                  <span>Keluar dari Akun Couple Tracker</span>
                </button>
              </div>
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

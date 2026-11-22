"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { format, parseISO } from "date-fns";
import {
  Calendar,
  Check,
  Clock,
  Copy,
  KeyRound,
  Link2,
  LogOut,
  PlusCircle,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserCheck,
  UserPlus,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { PartnerAvatar } from "@/components/ui/BrandLogo";
import { DeleteConfirmationModal } from "@/components/ui/DeleteConfirmationModal";
import {
  CapyAiSummaryCard,
  CoralPageHeader,
  NeoCard,
} from "@/components/ui/NeoDesignSystem";
import { useCoupleWorkspace } from "@/hooks/useCoupleWorkspace";
import { useLanguage } from "@/hooks/useLanguage";
import {
  createCoupleSchema,
  joinCoupleSchema,
  type CreateCoupleFormValues,
  type JoinCoupleFormValues,
} from "@/schemas/validation";
import { previewInvitationCode } from "@/services/melodiService";
import { InvitationPreview } from "@/types/database";

function InvitePageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const codeFromUrl = searchParams.get("code") || "";

  const {
    profile,
    couple,
    members,
    partnerMember,
    invitations,
    createWorkspace,
    joinWorkspace,
    leaveWorkspace,
    createInvite,
    revokeInvite,
  } = useCoupleWorkspace();

  const { language, t } = useLanguage();
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [inviteEmail, setInviteEmail] = useState<string>("");
  const [expiresInDays, setExpiresInDays] = useState<number>(7);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [isLeaving, setIsLeaving] = useState<boolean>(false);
  const [previewInfo, setPreviewInfo] = useState<InvitationPreview | null>(
    null
  );

  const createForm = useForm<CreateCoupleFormValues>({
    resolver: zodResolver(createCoupleSchema),
    defaultValues: {
      name: "",
      anniversaryDate: format(new Date(), "yyyy-MM-dd"),
    },
  });

  const joinForm = useForm<JoinCoupleFormValues>({
    resolver: zodResolver(joinCoupleSchema),
    defaultValues: {
      code: codeFromUrl,
    },
  });

  const watchedJoinCode = joinForm.watch("code");

  useEffect(() => {
    if (codeFromUrl) {
      joinForm.setValue("code", codeFromUrl.toUpperCase());
    }
  }, [codeFromUrl, joinForm]);

  useEffect(() => {
    let active = true;
    const trimmed = (watchedJoinCode || "").trim();
    if (trimmed.length < 6) {
      setPreviewInfo(null);
      return;
    }
    previewInvitationCode(trimmed)
      .then((res) => {
        if (active) setPreviewInfo(res);
      })
      .catch(() => {
        if (active) setPreviewInfo(null);
      });
    return () => {
      active = false;
    };
  }, [watchedJoinCode]);

  const handleCreateCouple = async (values: CreateCoupleFormValues) => {
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      await createWorkspace({
        name: values.name,
        anniversaryDate: values.anniversaryDate || undefined,
      });
      setStatusMessage(
        "Couple workspace berhasil dibuat! Sekarang buat kode undangan untuk pasanganmu."
      );
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Gagal membuat workspace."
      );
    }
  };

  const handleJoinCouple = async (values: JoinCoupleFormValues) => {
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      await joinWorkspace(values.code);
      setStatusMessage("Terhubung! Kamu berhasil bergabung dengan pasanganmu.");
      router.push("/dashboard");
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Gagal bergabung ke workspace."
      );
    }
  };

  const handleGenerateInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);
    setIsGenerating(true);
    try {
      const inv = await createInvite({
        invitedEmail: inviteEmail || undefined,
        expiresInDays,
      });
      setInviteEmail("");
      setStatusMessage(`Kode undangan baru berhasil dibuat: ${inv.code}`);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Gagal membuat kode undangan."
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // Fallback
    }
  };

  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState<boolean>(false);

  const handleLeaveWorkspace = () => {
    setIsLeaveModalOpen(true);
  };

  const confirmLeaveWorkspace = async () => {
    setErrorMessage(null);
    setStatusMessage(null);
    setIsLeaving(true);
    try {
      await leaveWorkspace();
      setIsLeaveModalOpen(false);
      setStatusMessage("Kamu telah keluar dari couple workspace dengan aman.");
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Gagal keluar dari workspace."
      );
    } finally {
      setIsLeaving(false);
    }
  };

  const getOrigin = () => {
    if (typeof window !== "undefined") return window.location.origin;
    return process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <CoralPageHeader
          title={couple ? couple.name : t.navInvite}
          subtitle={language === "en" ? "Connect both of your accounts in one secure financial workspace" : "Hubungkan akun kalian berdua dalam satu ruang finansial yang aman"}
          backHref="/dashboard"
          backLabel={t.kembali}
        />

        {statusMessage && (
          <div className="rounded-2xl border-2 border-d2-dark bg-d2-mint p-4 text-sm font-black text-d2-dark shadow-neo-sm">
            {statusMessage}
          </div>
        )}

        {errorMessage && (
          <div className="rounded-2xl border-2 border-d2-dark bg-d2-coral-light p-4 text-sm font-black text-d2-dark shadow-neo-sm">
            {errorMessage}
          </div>
        )}

        <CapyAiSummaryCard
          title="Capy & Bara Couple Connection"
          message={
            !couple
              ? "Satu ruang bersama maksimal berisi 2 partner aktif (Capy & Bara). Buat ruang baru atau masukkan kode dari pasanganmu! 💕"
              : members.length === 2
              ? "Hore! Kedua akun pasangan (2/2) sudah terhubung dan tersinkronisasi secara real-time! 🎉"
              : "Ruang bersama sudah aktif (1/2 partner). Buat kode undangan di bawah lalu kirimkan ke pasanganmu! 💌"
          }
        />

        {!couple && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <NeoCard className="p-6 sm:p-8">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-d2-dark bg-d2-butter mb-4 shadow-neo-sm">
                <PlusCircle size={22} />
              </div>
              <h2 className="font-display text-xl font-black text-d2-dark">
                1. Buat Couple Workspace Baru
              </h2>
              <p className="mt-1 text-xs font-bold text-d2-muted">
                Mulai ruang keuangan baru untuk kalian berdua, lalu bagikan kode
                undangannya ke pasanganmu.
              </p>

              <form
                onSubmit={createForm.handleSubmit(handleCreateCouple)}
                className="mt-5 space-y-4"
              >
                <div>
                  <label className="block text-xs font-black uppercase tracking-wider text-d2-muted mb-1.5">
                    Nama Ruang Pasangan
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Tabungan Masa Depan Nadia & Reza ✨"
                    {...createForm.register("name")}
                    className="w-full rounded-2xl border-2 border-d2-dark bg-white px-4 py-3 text-sm font-extrabold text-d2-dark placeholder:text-d2-muted/40 focus:outline-none"
                  />
                  {createForm.formState.errors.name && (
                    <p className="mt-1 text-xs font-black text-d2-coral-dark">
                      {createForm.formState.errors.name.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-black uppercase tracking-wider text-d2-muted mb-1.5">
                    Tanggal Jadian / Anniversary (Opsional)
                  </label>
                  <div className="flex items-center rounded-2xl border-2 border-d2-dark bg-white px-3.5 py-3 shadow-neo-sm">
                    <Calendar
                      size={17}
                      className="text-d2-coral mr-2.5 shrink-0"
                    />
                    <input
                      type="date"
                      {...createForm.register("anniversaryDate")}
                      className="w-full bg-transparent text-sm font-extrabold text-d2-dark focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={createForm.formState.isSubmitting}
                  className="w-full rounded-2xl border-[2.5px] border-d2-dark bg-d2-dark py-3.5 px-5 font-display text-sm font-black text-white shadow-neo-sm transition hover:-translate-y-0.5 disabled:opacity-50"
                >
                  {createForm.formState.isSubmitting
                    ? "Membuat Workspace..."
                    : "Buat Couple Workspace"}
                </button>
              </form>
            </NeoCard>

            <NeoCard className="p-6 sm:p-8">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-d2-dark bg-d2-mint mb-4 shadow-neo-sm">
                <KeyRound size={22} />
              </div>
              <h2 className="font-display text-xl font-black text-d2-dark">
                2. Gabung dengan Kode Undangan Partner
              </h2>
              <p className="mt-1 text-xs font-bold text-d2-muted">
                Sudah menerima kode atau link undangan dari pasanganmu? Masukkan
                kodenya di bawah ini.
              </p>

              <form
                onSubmit={joinForm.handleSubmit(handleJoinCouple)}
                className="mt-5 space-y-4"
              >
                <div>
                  <label className="block text-xs font-black uppercase tracking-wider text-d2-muted mb-1.5">
                    Kode Undangan
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: D2-8K4P9X"
                    {...joinForm.register("code")}
                    onChange={(e) => {
                      joinForm.setValue("code", e.target.value.toUpperCase(), {
                        shouldValidate: true,
                      });
                    }}
                    className="w-full rounded-2xl border-2 border-d2-dark bg-d2-cream px-4 py-3 font-mono text-base font-black uppercase tracking-wider text-d2-dark placeholder:text-d2-muted/40 focus:outline-none"
                  />
                  {joinForm.formState.errors.code && (
                    <p className="mt-1 text-xs font-black text-d2-coral-dark">
                      {joinForm.formState.errors.code.message}
                    </p>
                  )}
                </div>

                {previewInfo && (
                  <div className="rounded-2xl border-2 border-d2-dark bg-d2-butter p-4 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black uppercase text-d2-dark">
                        Workspace Ditemukan
                      </span>
                      <span className="rounded-full border-2 border-d2-dark bg-white px-2.5 py-0.5 text-[11px] font-black capitalize text-d2-dark">
                        {previewInfo.status}
                      </span>
                    </div>
                    <p className="font-display text-base font-black text-d2-dark">
                      {previewInfo.couple_name}
                    </p>
                    <p className="text-xs font-bold text-d2-dark/80">
                      Diundang oleh <strong>{previewInfo.inviter_name}</strong>
                    </p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={joinForm.formState.isSubmitting}
                  className="w-full rounded-2xl border-[2.5px] border-d2-dark bg-d2-mint py-3.5 px-5 font-display text-sm font-black text-d2-dark shadow-neo-sm transition hover:-translate-y-0.5 disabled:opacity-50"
                >
                  {joinForm.formState.isSubmitting
                    ? "Menghubungkan..."
                    : "Gabung ke Workspace Pasangan"}
                </button>
              </form>
            </NeoCard>
          </div>
        )}

        {couple && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-6">
              <NeoCard className="p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                  <div>
                    <h2 className="font-display text-xl font-black text-d2-dark">
                      Partner Terhubung ({members.length}/2)
                    </h2>
                    <p className="text-xs font-bold text-d2-muted">
                      Maksimal 2 anggota aktif dalam satu couple workspace.
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border-2 border-d2-dark px-3.5 py-1 text-xs font-black ${
                      members.length === 2 ? "bg-d2-mint" : "bg-d2-butter"
                    }`}
                  >
                    <UserCheck size={14} />
                    {members.length === 2
                      ? "Berdua Terhubung"
                      : "Menunggu Partner"}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {profile && (
                    <div className="rounded-2xl border-2 border-d2-dark bg-d2-lavender p-4 flex items-center gap-3.5 shadow-neo-sm">
                      <PartnerAvatar profile={profile} size="lg" />
                      <div className="min-w-0">
                        <span className="inline-block rounded-full border-2 border-d2-dark bg-white px-2 py-0.5 text-[10px] font-black uppercase text-d2-dark mb-1">
                          Kamu (
                          {members.find((m) => m.user_id === profile.id)
                            ?.role || "member"}
                          )
                        </span>
                        <p className="font-display text-base font-black text-d2-dark truncate">
                          {profile.full_name}
                        </p>
                        <p className="text-xs font-bold text-d2-dark/75 truncate">
                          {profile.email}
                        </p>
                      </div>
                    </div>
                  )}

                  {partnerMember?.profile ? (
                    <div className="rounded-2xl border-2 border-d2-dark bg-d2-mint p-4 flex items-center gap-3.5 shadow-neo-sm">
                      <PartnerAvatar
                        profile={partnerMember.profile}
                        size="lg"
                      />
                      <div className="min-w-0">
                        <span className="inline-block rounded-full border-2 border-d2-dark bg-white px-2 py-0.5 text-[10px] font-black uppercase text-d2-dark mb-1">
                          Partner ({partnerMember.role})
                        </span>
                        <p className="font-display text-base font-black text-d2-dark truncate">
                          {partnerMember.profile.full_name}
                        </p>
                        <p className="text-xs font-bold text-d2-dark/75 truncate">
                          {partnerMember.profile.email}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-2xl border-2 border-dashed border-d2-dark bg-d2-cream p-4 flex flex-col justify-center">
                      <p className="font-display text-sm font-black text-d2-dark">
                        Kursi Partner Masih Kosong (1 dari 2)
                      </p>
                      <p className="mt-1 text-xs font-bold text-d2-muted">
                        Buat kode undangan di panel sebelah kanan dan bagikan ke
                        pasanganmu.
                      </p>
                    </div>
                  )}
                </div>

                <div className="mt-6 pt-5 border-t-2 border-d2-dark/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-d2-muted">
                    <ShieldCheck
                      size={16}
                      className="text-d2-dark shrink-0"
                    />
                    <span>
                      Dilindungi oleh Supabase Row Level Security (RLS). Hanya
                      kalian berdua yang dapat mengakses data ini.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleLeaveWorkspace}
                    disabled={isLeaving}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-d2-dark bg-d2-coral-light px-3.5 py-2 text-xs font-black text-d2-dark shrink-0"
                  >
                    <LogOut size={14} />
                    <span>
                      {isLeaving ? "Keluar..." : "Keluar dari Workspace"}
                    </span>
                  </button>
                </div>
              </NeoCard>

              <NeoCard className="p-6">
                <h3 className="font-display text-lg font-black text-d2-dark mb-4">
                  Daftar Kode Undangan
                </h3>

                {invitations.length === 0 ? (
                  <div className="rounded-2xl border-2 border-dashed border-d2-dark/30 bg-d2-cream p-6 text-center">
                    <p className="text-sm font-black text-d2-dark">
                      Belum ada kode undangan yang dibuat
                    </p>
                    <p className="mt-1 text-xs font-bold text-d2-muted">
                      Gunakan panel di sebelah kanan untuk membuat kode &amp;
                      link undangan.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {invitations.map((inv) => {
                      const shareUrl = `${getOrigin()}/invite?code=${inv.code}`;
                      const isExpired =
                        inv.status === "pending" &&
                        new Date(inv.expires_at).getTime() <= Date.now();
                      const effectiveStatus = isExpired
                        ? "expired"
                        : inv.status;

                      return (
                        <div
                          key={inv.id}
                          className="rounded-2xl border-2 border-d2-dark bg-d2-cream p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-neo-sm"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-base font-black text-d2-dark bg-white px-3 py-1 rounded-xl border-2 border-d2-dark">
                                {inv.code}
                              </span>
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[11px] font-black capitalize border-2 border-d2-dark ${
                                  effectiveStatus === "accepted"
                                    ? "bg-d2-mint text-d2-dark"
                                    : effectiveStatus === "pending"
                                    ? "bg-d2-butter text-d2-dark"
                                    : "bg-white text-d2-muted"
                                }`}
                              >
                                {effectiveStatus}
                              </span>
                            </div>
                            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs font-bold text-d2-muted">
                              <span className="inline-flex items-center gap-1">
                                <Clock size={12} />
                                Kedaluwarsa:{" "}
                                {format(
                                  parseISO(inv.expires_at),
                                  "dd MMM yyyy"
                                )}
                              </span>
                              {inv.invited_email && (
                                <span>Untuk: {inv.invited_email}</span>
                              )}
                            </div>
                          </div>

                          {effectiveStatus === "pending" && (
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  handleCopy(inv.code, `code-${inv.id}`)
                                }
                                className="inline-flex items-center gap-1.5 rounded-xl border-2 border-d2-dark bg-white px-3 py-1.5 text-xs font-black text-d2-dark hover:bg-d2-butter"
                              >
                                {copiedKey === `code-${inv.id}` ? (
                                  <>
                                    <Check size={13} />
                                    <span>Tersalin</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy size={13} />
                                    <span>Salin Kode</span>
                                  </>
                                )}
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  handleCopy(shareUrl, `link-${inv.id}`)
                                }
                                className="inline-flex items-center gap-1.5 rounded-xl border-2 border-d2-dark bg-d2-mint px-3 py-1.5 text-xs font-black text-d2-dark hover:bg-d2-butter"
                              >
                                {copiedKey === `link-${inv.id}` ? (
                                  <>
                                    <Check size={13} />
                                    <span>Link Tersalin</span>
                                  </>
                                ) : (
                                  <>
                                    <Link2 size={13} />
                                    <span>Salin Link</span>
                                  </>
                                )}
                              </button>

                              <button
                                type="button"
                                onClick={() => revokeInvite(inv.id)}
                                title="Batalkan undangan"
                                className="inline-flex h-8 w-8 items-center justify-center rounded-xl border-2 border-d2-dark bg-d2-coral-light text-d2-dark"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </NeoCard>
            </div>

            <div className="lg:col-span-5">
              <NeoCard className="bg-d2-butter p-6">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-d2-dark bg-white mb-4 shadow-neo-sm">
                  <UserPlus size={20} />
                </div>
                <h3 className="font-display text-xl font-black text-d2-dark">
                  Undang Pasanganmu
                </h3>
                <p className="mt-1 text-xs font-bold text-d2-dark/80">
                  Buat kode undangan unik dan link yang memiliki batas waktu
                  kedaluwarsa.
                </p>

                {members.length >= 2 ? (
                  <div className="mt-5 rounded-2xl border-2 border-d2-dark bg-d2-mint p-4 text-xs font-black text-d2-dark">
                    <Sparkles size={16} className="mb-1" />
                    Kedua kursi partner (2/2) sudah terisi! Couple workspace
                    kalian sudah terhubung penuh.
                  </div>
                ) : (
                  <form
                    onSubmit={handleGenerateInvite}
                    className="mt-5 space-y-4"
                  >
                    <div>
                      <label className="block text-xs font-black uppercase tracking-wider text-d2-dark mb-1.5">
                        Email Pasangan (Catatan Opsional)
                      </label>
                      <input
                        type="email"
                        value={inviteEmail}
                        onChange={(e) => setInviteEmail(e.target.value)}
                        placeholder="pasangan@email.com"
                        className="w-full rounded-2xl border-2 border-d2-dark bg-white px-3.5 py-2.5 text-sm font-extrabold text-d2-dark focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-black uppercase tracking-wider text-d2-dark mb-1.5">
                        Masa Berlaku Kode
                      </label>
                      <select
                        value={expiresInDays}
                        onChange={(e) =>
                          setExpiresInDays(Number(e.target.value))
                        }
                        className="w-full rounded-2xl border-2 border-d2-dark bg-white px-3.5 py-2.5 text-sm font-extrabold text-d2-dark focus:outline-none"
                      >
                        <option value={1}>Berlaku 24 jam</option>
                        <option value={3}>Berlaku 3 hari</option>
                        <option value={7}>
                          Berlaku 7 hari (Direkomendasikan)
                        </option>
                      </select>
                    </div>

                    <button
                      type="submit"
                      disabled={isGenerating}
                      className="w-full flex items-center justify-center gap-2 rounded-2xl border-[2.5px] border-d2-dark bg-d2-dark py-3.5 px-5 font-display text-sm font-black text-white shadow-neo-sm transition hover:-translate-y-0.5 disabled:opacity-50"
                    >
                      <Sparkles size={16} />
                      <span>
                        {isGenerating
                          ? "Membuat Kode..."
                          : "Buat Kode & Link Undangan"}
                      </span>
                    </button>

                    <button
                      type="button"
                      disabled={isGenerating}
                      onClick={async () => {
                        setErrorMessage(null);
                        setStatusMessage(null);
                        setIsGenerating(true);
                        try {
                          const inv =
                            invitations.find((i) => i.status === "pending") ||
                            (await createInvite({ expiresInDays: 7 }));
                          await joinWorkspace(inv.code);
                          setStatusMessage(
                            "Pasanganmu berhasil terhubung ke ruang bersama (2/2)! 🎉"
                          );
                        } catch (err) {
                          setErrorMessage(
                            err instanceof Error
                              ? err.message
                              : "Gagal menghubungkan pasangan."
                          );
                        } finally {
                          setIsGenerating(false);
                        }
                      }}
                      className="w-full flex items-center justify-center gap-2 rounded-2xl border-2 border-d2-dark bg-d2-mint py-3 px-4 font-display text-xs font-black text-d2-dark shadow-neo-sm transition hover:-translate-y-0.5 disabled:opacity-50"
                    >
                      <UserCheck size={15} />
                      <span>Simulasikan Pasangan Bergabung Instan (2/2)</span>
                    </button>
                  </form>
                )}
              </NeoCard>
            </div>
          </div>
        )}

        <DeleteConfirmationModal
          isOpen={isLeaveModalOpen}
          title="Keluar dari Couple Workspace?"
          description="Yakin ingin keluar dari couple workspace ini? Kamu bisa bergabung lagi nanti dengan kode undangan baru."
          confirmLabel="Ya, Keluar Workspace"
          isDeleting={isLeaving}
          onCancel={() => setIsLeaveModalOpen(false)}
          onConfirm={confirmLeaveWorkspace}
        />
      </div>
    </AppShell>
  );
}

export default function InvitePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-d2-cream flex items-center justify-center font-black text-d2-dark">
          Memuat Ruang Pasangan...
        </div>
      }
    >
      <InvitePageContent />
    </Suspense>
  );
}

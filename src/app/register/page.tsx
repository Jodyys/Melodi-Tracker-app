"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, KeyRound, Mail, Sparkles, User, Zap } from "lucide-react";
import {
  BrandLogo,
  CAPY_AVATAR_PRESETS,
  CapyMiniIcon,
  CoupleCapyLoveIllustration,
  PartnerAvatar,
} from "@/components/ui/BrandLogo";
import { AuthAnimatedBackground } from "@/components/ui/AuthAnimatedBackground";
import { registerWithEmail } from "@/services/melodiService";
import { useCoupleWorkspace } from "@/hooks/useCoupleWorkspace";
import { AVATAR_PALETTE, cn } from "@/utils/cn";

function RegisterContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = searchParams.get("redirect") || "/dashboard";
  const nameParam = searchParams.get("fullName") || "";
  const emailParam = searchParams.get("email") || "";
  const passwordParam = searchParams.get("password") || "";

  const { setAuthenticatedProfile, isLiveSupabase } = useCoupleWorkspace();

  const [fullName, setFullName] = useState<string>(nameParam);
  const [email, setEmail] = useState<string>(emailParam);
  const [password, setPassword] = useState<string>(passwordParam);
  const [confirmPassword, setConfirmPassword] = useState<string>(passwordParam);
  const [avatarColor, setAvatarColor] = useState<string>("#5CE18B");
  const [avatarEmoji, setAvatarEmoji] = useState<string>("capy:box1");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [verificationSentEmail, setVerificationSentEmail] = useState<string | null>(null);
  const autoRegisterAttempted = useRef(false);

  const performRegister = async (params: {
    fullName: string;
    email: string;
    password: string;
    confirmPassword: string;
    avatarColor: string;
    avatarEmoji: string;
  }) => {
    setAuthError(null);
    const trimmedName = params.fullName.trim();
    const trimmedEmail = params.email.trim().toLowerCase();

    if (trimmedName.length < 2) {
      setAuthError("Nama lengkap / panggilan minimal 2 karakter.");
      return;
    }
    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      setAuthError("Masukkan alamat email yang valid (contoh: nama@email.com).");
      return;
    }
    if (!params.password || params.password.length < 6) {
      setAuthError("Password minimal harus 6 karakter.");
      return;
    }
    if (params.password !== params.confirmPassword) {
      setAuthError("Konfirmasi password tidak sama dengan password.");
      return;
    }

    setIsSubmitting(true);
    try {
      const guardRes = await fetch("/api/auth-guard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "register", mode: "check" }),
      });
      if (guardRes.status === 429) {
        const guardData = await guardRes.json().catch(() => ({}));
        setAuthError(
          guardData.error ||
            "Terlalu banyak percobaan pendaftaran. Silakan tunggu sebentar."
        );
        setIsSubmitting(false);
        return;
      }

      const profile = await registerWithEmail({
        email: trimmedEmail,
        password: params.password,
        fullName: trimmedName,
        avatarColor: params.avatarColor,
        avatarEmoji: params.avatarEmoji,
      });
      if (profile.needsEmailVerification) {
        setVerificationSentEmail(trimmedEmail);
        return;
      }
      await setAuthenticatedProfile(profile);
      router.replace(redirectTarget);
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? err.message
          : "Gagal mendaftarkan akun. Silakan coba lagi."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    if (emailParam && passwordParam && !autoRegisterAttempted.current) {
      autoRegisterAttempted.current = true;
      const derivedName =
        nameParam.trim() ||
        emailParam
          .split("@")[0]
          .replace(/[._-]+/g, " ")
          .replace(/\b\w/g, (l) => l.toUpperCase()) ||
        "Partner";
      setFullName(derivedName);
      setEmail(emailParam);
      setPassword(passwordParam);
      setConfirmPassword(passwordParam);
      void performRegister({
        fullName: derivedName,
        email: emailParam,
        password: passwordParam,
        confirmPassword: passwordParam,
        avatarColor,
        avatarEmoji,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [emailParam, passwordParam, nameParam]);

  const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    await performRegister({
      fullName,
      email,
      password,
      confirmPassword: confirmPassword || password,
      avatarColor,
      avatarEmoji,
    });
  };

  const handleQuickInstantRegister = async () => {
    const instantEmail = email.trim() || "pamanherpp@gmail.com";
    const instantName =
      fullName.trim() ||
      instantEmail
        .split("@")[0]
        .replace(/[._-]+/g, " ")
        .replace(/\b\w/g, (l) => l.toUpperCase()) ||
      "Capy Partner";
    const instantPass = password || "123456";
    setFullName(instantName);
    setEmail(instantEmail);
    setPassword(instantPass);
    setConfirmPassword(instantPass);
    await performRegister({
      fullName: instantName,
      email: instantEmail,
      password: instantPass,
      confirmPassword: instantPass,
      avatarColor,
      avatarEmoji,
    });
  };

  return (
    <div className="relative min-h-screen bg-d2-cream flex flex-col justify-between p-4 sm:p-8 overflow-x-hidden">
      <AuthAnimatedBackground />
      <div className="relative z-10 mx-auto w-full max-w-6xl flex items-center justify-between">
        <Link href="/">
          <BrandLogo size="md" showTagline />
        </Link>
        <Link
          href={`/login${
            redirectTarget !== "/dashboard"
              ? `?redirect=${encodeURIComponent(redirectTarget)}`
              : ""
          }`}
          className="rounded-2xl border-2 border-d2-dark bg-white px-4 py-2 text-xs sm:text-sm font-black text-d2-dark shadow-neo-sm transition hover:bg-d2-butter"
        >
          Masuk
        </Link>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-lg my-8">
        <div className="rounded-3xl border-[2.5px] border-d2-dark bg-white p-6 sm:p-8 shadow-neo-lg">
          <div className="flex items-center justify-between mb-3">
            <div className="inline-flex items-center gap-1.5 rounded-full border-2 border-d2-dark bg-d2-butter px-3 py-1 text-xs font-black text-d2-dark">
              <Sparkles size={13} />
              <span>Mulai Perjalanan Cuan Berdua</span>
            </div>
            <CoupleCapyLoveIllustration className="w-16 h-12" />
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-black text-d2-dark">
            Daftar Akun Melodi
          </h1>
          <p className="mt-1 text-sm font-bold text-d2-muted">
            Masing-masing partner mendaftar akun sendiri, lalu terhubung ke satu
            couple workspace bersama.
          </p>

          {authError && (
            <div className="mt-4 rounded-2xl border-2 border-d2-dark bg-d2-coral-light p-3.5 text-xs font-black text-d2-dark">
              {authError}
            </div>
          )}

          {verificationSentEmail ? (
            <div className="mt-5 rounded-2xl border-2 border-d2-dark bg-d2-mint p-5 text-center space-y-3 shadow-neo-sm">
              <p className="text-2xl">📧✨</p>
              <h2 className="font-display text-lg font-black text-d2-dark">
                Cek Email Kamu untuk Verifikasi!
              </h2>
              <p className="text-xs font-bold text-d2-dark/80 leading-relaxed">
                Kami sudah mengirim link konfirmasi ke{" "}
                <strong className="underline">{verificationSentEmail}</strong>.
                Klik link di inbox (atau folder Spam), lalu masuk dengan akunmu.
              </p>
              <Link
                href="/login"
                className="inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-d2-dark bg-d2-butter px-5 py-2.5 font-display text-xs font-black text-d2-dark shadow-neo-sm transition-transform duration-75 active:scale-95"
              >
                <span>Lanjut ke Halaman Masuk</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          ) : (
          <form
            method="post"
            onSubmit={handleFormSubmit}
            className="mt-5 space-y-4"
          >
            {/* Avatar Preview & Picker */}
            <div className="rounded-2xl border-2 border-d2-dark bg-d2-cream p-4 shadow-neo-sm">
              <div className="flex items-center gap-3.5 mb-3">
                <PartnerAvatar
                  profile={{
                    full_name: fullName || "Kamu",
                    avatar_color: avatarColor,
                    avatar_emoji: avatarEmoji,
                  }}
                  size="lg"
                />
                <div>
                  <p className="text-xs font-black uppercase tracking-wider text-d2-muted">
                    Badge Avatar Partner
                  </p>
                  <p className="font-display text-base font-black text-d2-dark">
                    {fullName || "Nama Kamu"}
                  </p>
                  <p className="text-xs font-bold text-d2-muted">
                    Pilih warna &amp; emoji agar pasanganmu mudah mengenali
                    transaksimu!
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 mb-2.5">
                {AVATAR_PALETTE.map((c) => (
                  <button
                    key={c.hex}
                    type="button"
                    onClick={() => setAvatarColor(c.hex)}
                    style={{ backgroundColor: c.hex }}
                    title={c.name}
                    className={cn(
                      "h-7 w-7 rounded-full border-2 transition",
                      avatarColor === c.hex
                        ? "border-d2-dark scale-110 shadow-neo-sm"
                        : "border-d2-dark/30 opacity-75 hover:opacity-100"
                    )}
                  />
                ))}
              </div>

              <div className="grid grid-cols-3 gap-2">
                {CAPY_AVATAR_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setAvatarEmoji(preset.id)}
                    className={cn(
                      "flex items-center gap-2 rounded-xl border-2 p-1.5 text-left transition",
                      avatarEmoji === preset.id
                        ? "border-d2-dark bg-d2-butter shadow-neo-sm scale-[1.02]"
                        : "border-d2-dark/15 bg-white hover:bg-d2-cream"
                    )}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={preset.src}
                      alt={preset.label}
                      className="h-8 w-8 object-contain object-bottom select-none shrink-0"
                    />
                    <span className="text-[11px] font-black text-d2-dark truncate">
                      {preset.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-d2-muted mb-1.5">
                Nama Lengkap / Panggilan
              </label>
              <div className="flex items-center rounded-2xl border-2 border-d2-dark bg-white px-3.5 py-3 shadow-neo-sm">
                <User size={17} className="text-d2-muted mr-2.5 shrink-0" />
                <input
                  type="text"
                  name="fullName"
                  required
                  minLength={2}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Contoh: Raka Pratama"
                  className="w-full bg-transparent text-sm font-extrabold text-d2-dark placeholder:text-d2-muted/50 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-d2-muted mb-1.5">
                Alamat Email
              </label>
              <div className="flex items-center rounded-2xl border-2 border-d2-dark bg-white px-3.5 py-3 shadow-neo-sm">
                <Mail size={17} className="text-d2-muted mr-2.5 shrink-0" />
                <input
                  type="email"
                  name="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full bg-transparent text-sm font-extrabold text-d2-dark placeholder:text-d2-muted/50 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-d2-muted mb-1.5">
                  Password
                </label>
                <div className="flex items-center rounded-2xl border-2 border-d2-dark bg-white px-3.5 py-3 shadow-neo-sm">
                  <KeyRound size={17} className="text-d2-muted mr-2 shrink-0" />
                  <input
                    type="password"
                    name="password"
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min. 6 karakter"
                    className="w-full bg-transparent text-sm font-extrabold text-d2-dark placeholder:text-d2-muted/50 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-d2-muted mb-1.5">
                  Ulangi Password
                </label>
                <div className="flex items-center rounded-2xl border-2 border-d2-dark bg-white px-3.5 py-3 shadow-neo-sm">
                  <KeyRound size={17} className="text-d2-muted mr-2 shrink-0" />
                  <input
                    type="password"
                    name="confirmPassword"
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Ulangi password"
                    className="w-full bg-transparent text-sm font-extrabold text-d2-dark placeholder:text-d2-muted/50 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl border-[2.5px] border-d2-dark bg-d2-mint py-3.5 px-5 font-display text-sm font-black text-d2-dark shadow-neo-sm transition hover:-translate-y-0.5 disabled:opacity-50"
            >
              <span>
                {isSubmitting ? "Membuat Akun..." : "Daftar Akun Sekarang"}
              </span>
              <ArrowRight size={17} strokeWidth={2.8} />
            </button>

            {!isLiveSupabase && (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleQuickInstantRegister}
                className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-d2-dark bg-d2-butter py-3 px-4 font-display text-xs font-black text-d2-dark shadow-neo-sm transition hover:-translate-y-0.5 disabled:opacity-50"
              >
                <Zap size={15} />
                <CapyMiniIcon variant="hearts" size={20} />
                <span>Daftar &amp; Masuk Instan (1-Klik)</span>
              </button>
            )}
          </form>
          )}

          <p className="mt-6 text-center text-xs font-bold text-d2-muted">
            Sudah punya akun Melodi?{" "}
            <Link
              href={`/login${
                redirectTarget !== "/dashboard"
                  ? `?redirect=${encodeURIComponent(redirectTarget)}`
                  : ""
              }`}
              className="font-black text-d2-dark underline decoration-2 underline-offset-4"
            >
              Masuk di sini
            </Link>
          </p>
        </div>
      </div>

      <div className="text-center text-xs font-extrabold text-d2-muted">
        Melodi — Atur Cuan Berdua Tanpa Drama.
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-d2-cream flex items-center justify-center font-black text-d2-dark">
          Memuat Halaman Pendaftaran...
        </div>
      }
    >
      <RegisterContent />
    </Suspense>
  );
}

"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Eye, EyeOff, KeyRound, Mail } from "lucide-react";
import {
  BrandLogo,
  CapyMiniIcon,
} from "@/components/ui/BrandLogo";
import { loginWithEmail } from "@/services/melodiService";
import { useCoupleWorkspace } from "@/hooks/useCoupleWorkspace";

function LoginContent() {
  const searchParams = useSearchParams();
  const redirectTarget = searchParams.get("redirect") || "/dashboard";
  const emailParam = searchParams.get("email") || "";
  const passwordParam = searchParams.get("password") || "";

  const { setAuthenticatedProfile, isLiveSupabase } = useCoupleWorkspace();

  const [email, setEmail] = useState<string>(emailParam);
  const [password, setPassword] = useState<string>(passwordParam);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [honeypot, setHoneypot] = useState<string>("");
  const [showPassword, setShowPassword] = useState(false);
  const autoLoginAttempted = useRef(false);

  const performLogin = async (targetEmail: string, targetPassword: string) => {
    setAuthError(null);
    if (honeypot) return; // Reject automated bot submissions

    let trimmedEmail = targetEmail.trim().toLowerCase();
    if (!trimmedEmail) {
      trimmedEmail = "jodi@gmail.com";
    }
    if (!trimmedEmail.includes("@")) {
      trimmedEmail = `${trimmedEmail}@gmail.com`;
    }

    const effectivePassword = targetPassword || "123456";
    if (isLiveSupabase && effectivePassword.length < 6) {
      setAuthError("Password minimal harus 6 karakter.");
      return;
    }

    setIsSubmitting(true);
    try {
      const guardRes = await fetch("/api/auth-guard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "login", mode: "check" }),
      });
      if (guardRes.status === 429) {
        const guardData = await guardRes.json().catch(() => ({}));
        setAuthError(
          guardData.error ||
            "Terlalu banyak percobaan login. Silakan tunggu sebentar."
        );
        setIsSubmitting(false);
        return;
      }

      const profile = await loginWithEmail({
        email: trimmedEmail,
        password: effectivePassword,
      });
      void fetch("/api/auth-guard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "login", mode: "reset" }),
      });
      await setAuthenticatedProfile(profile);
      // Hard navigation ensures clean loading across mobile browsers and tunnels
      window.location.href = redirectTarget;
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? err.message
          : "Gagal masuk. Periksa kembali email dan password kamu."
      );
      setIsSubmitting(false);
    }
  };

  // Auto-handle if URL contains ?email=...&password=... from a previous form submit
  useEffect(() => {
    if (emailParam && passwordParam && !autoLoginAttempted.current) {
      autoLoginAttempted.current = true;
      setEmail(emailParam);
      setPassword(passwordParam);
      void performLogin(emailParam, passwordParam);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [emailParam, passwordParam]);

  const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    await performLogin(email, password);
  };

  const handleLoginAs = async (targetEmail: string) => {
    setEmail(targetEmail);
    setPassword("123456");
    await performLogin(targetEmail, "123456");
  };

  return (
    <div className="flex min-h-[100dvh] flex-col bg-d2-cream px-4 py-5 text-d2-dark sm:min-h-screen sm:py-8">
      <div className="mx-auto flex w-full max-w-md justify-start">
        <Link href="/">
          <BrandLogo size="sm" />
        </Link>
      </div>

      <div className="mx-auto my-auto w-full max-w-md py-5 sm:my-0 sm:mt-10 sm:py-0">
        <div className="relative flex h-40 items-center justify-end overflow-hidden rounded-3xl border-[2.5px] border-d2-dark bg-d2-coral px-6 shadow-neo-sm sm:h-48">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/mascots/capy-login-peek.png" alt="Capy menyapa dari panel login" className="absolute -bottom-4 left-0 h-40 w-40 object-contain sm:h-48 sm:w-48" />
          <div className="relative z-10 ml-32 flex-1 text-center text-white"><p className="font-display text-2xl font-black leading-tight sm:text-3xl">Hai, kamu<br />kembali!</p><p className="mx-auto mt-2 max-w-[13rem] text-xs font-bold leading-snug sm:text-sm">Ruang cuan kalian sudah menunggu.</p></div>
        </div>
        <div className="relative -mt-4 rounded-3xl border-[2.5px] border-d2-dark bg-white p-5 shadow-neo-lg sm:p-7">

          <h1 className="font-display text-2xl sm:text-3xl font-black text-d2-dark">
            Masuk ke akunmu
          </h1>
          <p className="mt-1 text-sm font-bold text-d2-muted">Lanjutkan catatan keuangan kalian.</p>

          {!isLiveSupabase && (
            <div className="mt-4 rounded-2xl border-2 border-d2-dark bg-d2-butter p-3 text-xs font-bold text-d2-dark">
              ✨ <strong>Mode Lokal Multi-Tab Aktif:</strong> Ketik email &amp;
              password apa saja (min. 6 karakter) untuk langsung masuk atau
              membuat akun otomatis!
            </div>
          )}

          {authError && (
            <div className="mt-4 rounded-2xl border-2 border-d2-dark bg-d2-coral-light p-3.5 text-xs font-black text-d2-dark">
              {authError}
            </div>
          )}

          <form
            method="post"
            onSubmit={handleFormSubmit}
            className="mt-5 space-y-4"
          >
            {/* Hidden honeypot against automated spam bots */}
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              className="hidden"
              aria-hidden="true"
            />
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
                  placeholder="Masukkan email"
                  className="w-full bg-transparent text-sm font-extrabold text-d2-dark placeholder:text-d2-muted/50 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-d2-muted mb-1.5">
                Password
              </label>
              <div className="flex items-center rounded-2xl border-2 border-d2-dark bg-white px-3.5 py-3 shadow-neo-sm">
                <KeyRound size={17} className="text-d2-muted mr-2.5 shrink-0" />
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  required
                  minLength={6}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="w-full bg-transparent text-sm font-extrabold text-d2-dark placeholder:text-d2-muted/50 focus:outline-none"
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Sembunyikan password" : "Lihat password"} className="ml-2 text-d2-muted">{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl border-[2.5px] border-d2-dark bg-d2-dark py-3.5 px-5 font-display text-sm font-black text-white shadow-neo-sm transition hover:-translate-y-0.5 disabled:opacity-50"
            >
              <span>{isSubmitting ? "Memproses..." : "Masuk"}</span>
              <span className="grid h-6 w-6 place-items-center rounded-full bg-d2-mint text-d2-dark"><ArrowRight size={15} strokeWidth={2.8} /></span>
            </button>

            {!isLiveSupabase && (
              <div className="space-y-2 pt-2 border-t-2 border-d2-dark/15">
                <p className="text-[11px] font-black uppercase tracking-wider text-d2-muted text-center">
                  ⚡ Masuk Cepat 1-Klik (Langsung Masuk):
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => handleLoginAs("jodi@gmail.com")}
                    className="flex items-center justify-center gap-1.5 rounded-2xl border-2 border-d2-dark bg-d2-butter py-2.5 px-3 font-display text-xs font-black text-d2-dark shadow-neo-sm transition hover:-translate-y-0.5 disabled:opacity-50"
                  >
                    <CapyMiniIcon variant="cool" size={18} />
                    <span>Jodi (Owner)</span>
                  </button>
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => handleLoginAs("pamanherpp@gmail.com")}
                    className="flex items-center justify-center gap-1.5 rounded-2xl border-2 border-d2-dark bg-d2-mint py-2.5 px-3 font-display text-xs font-black text-d2-dark shadow-neo-sm transition hover:-translate-y-0.5 disabled:opacity-50"
                  >
                    <CapyMiniIcon variant="hearts" size={18} />
                    <span>Mela (Pasangan)</span>
                  </button>
                </div>
              </div>
            )}
          </form>

          <p className="mt-6 text-center text-xs font-bold text-d2-muted">
            Belum punya akun?{" "}
            <Link
              href={`/register${
                redirectTarget !== "/dashboard"
                  ? `?redirect=${encodeURIComponent(redirectTarget)}`
                  : ""
              }`}
              className="font-black text-d2-coral underline decoration-2 underline-offset-4"
            >
              Buat akun baru
            </Link>
          </p>
        </div>
      </div>

    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-d2-cream flex items-center justify-center font-black text-d2-dark">
          Memuat Halaman Login...
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}

"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, KeyRound, Mail, Sparkles, Zap } from "lucide-react";
import {
  BrandLogo,
  CapyMiniIcon,
  CoupleCapyLoveIllustration,
} from "@/components/ui/BrandLogo";
import { AuthAnimatedBackground } from "@/components/ui/AuthAnimatedBackground";
import { loginWithEmail } from "@/services/melodiService";
import { useCoupleWorkspace } from "@/hooks/useCoupleWorkspace";

function LoginContent() {
  const router = useRouter();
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
    <div className="relative min-h-screen bg-d2-cream flex flex-col justify-between p-4 sm:p-8 overflow-x-hidden">
      <AuthAnimatedBackground />
      <div className="relative z-10 mx-auto w-full max-w-6xl flex items-center justify-between">
        <Link href="/">
          <BrandLogo size="md" showTagline />
        </Link>
        <Link
          href={`/register${
            redirectTarget !== "/dashboard"
              ? `?redirect=${encodeURIComponent(redirectTarget)}`
              : ""
          }`}
          className="rounded-2xl border-2 border-d2-dark bg-d2-butter px-4 py-2 text-xs sm:text-sm font-black text-d2-dark shadow-neo-sm transition hover:-translate-y-0.5"
        >
          Daftar Akun
        </Link>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-md my-8">
        <div className="rounded-3xl border-[2.5px] border-d2-dark bg-white p-6 sm:p-8 shadow-neo-lg">
          <div className="flex items-center justify-between mb-4">
            <div className="inline-flex items-center gap-1.5 rounded-full border-2 border-d2-dark bg-d2-lavender px-3 py-1 text-xs font-black text-d2-dark">
              <Sparkles size={13} />
              <span>Selamat Datang Kembali</span>
            </div>
            <CoupleCapyLoveIllustration className="w-16 h-12" />
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-black text-d2-dark">
            Masuk ke Melodi
          </h1>
          <p className="mt-1 text-sm font-bold text-d2-muted">
            Atur Cuan Berdua Tanpa Drama. Masuk untuk memantau ruang cuan
            pasanganmu.
          </p>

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
            className="mt-6 space-y-4"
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
                  type="password"
                  name="password"
                  required
                  minLength={6}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="w-full bg-transparent text-sm font-extrabold text-d2-dark placeholder:text-d2-muted/50 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl border-[2.5px] border-d2-dark bg-d2-dark py-3.5 px-5 font-display text-sm font-black text-white shadow-neo-sm transition hover:-translate-y-0.5 disabled:opacity-50"
            >
              <span>{isSubmitting ? "Memproses Masuk..." : "Masuk Sekarang"}</span>
              <ArrowRight size={17} strokeWidth={2.8} />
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
            Belum punya akun Melodi?{" "}
            <Link
              href={`/register${
                redirectTarget !== "/dashboard"
                  ? `?redirect=${encodeURIComponent(redirectTarget)}`
                  : ""
              }`}
              className="font-black text-d2-dark underline decoration-2 underline-offset-4"
            >
              Daftar gratis di sini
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

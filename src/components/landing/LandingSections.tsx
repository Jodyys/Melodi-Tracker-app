"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  BarChart3,
  ClipboardList,
  Eye,
  EyeOff,
  ShoppingCart,
  Target,
  TrendingDown,
  TrendingUp,
  Utensils,
} from "lucide-react";
import { useCoupleWorkspace } from "@/hooks/useCoupleWorkspace";

export function LandingSections() {
  const { profile } = useCoupleWorkspace();
  const [hideBalance, setHideBalance] = useState(false);
  const primaryHref = profile ? "/dashboard" : "/register";

  return (
    <main className="flex-1">
      <section className="mx-auto max-w-6xl px-4 pb-10 pt-8 sm:px-6 sm:pb-16 sm:pt-14 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-[0.86fr_1.14fr] lg:gap-12">
          <div className="text-center lg:text-left">
            <h1 className="font-display text-4xl font-black leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              <span className="hidden lg:inline">Satu ruang untuk </span>
              <span className="lg:hidden">Atur </span>
              <span className="inline-block rounded-2xl border-[2.5px] border-d2-dark bg-d2-mint px-2.5 shadow-neo-sm">
                Cuan
              </span>{" "}
              <span className="inline-block rounded-2xl border-[2.5px] border-d2-dark bg-d2-coral px-2.5 text-white shadow-neo-sm">
                Berdua
              </span>
            </h1>
            <p className="mx-auto mt-5 max-w-lg text-sm font-bold leading-relaxed text-d2-muted sm:text-base lg:mx-0">
              Catat pemasukan, pengeluaran, budget bulanan, dan tabungan target bersama pasangan dalam satu workspace yang transparan.
            </p>
            <div className="mt-6 grid gap-3 sm:flex sm:flex-wrap sm:justify-center lg:justify-start">
              <Link
                href={primaryHref}
                className="inline-flex min-h-12 items-center justify-center rounded-2xl border-[2.5px] border-d2-dark bg-d2-coral px-6 py-3 font-display font-black text-white shadow-neo-sm transition hover:-translate-y-0.5"
              >
                {profile ? "Buka Dashboard" : "Buat Ruang Berdua"}
              </Link>
              <Link
                href={profile ? "/invite" : "/login"}
                className="inline-flex min-h-12 items-center justify-center rounded-2xl border-[2.5px] border-d2-dark bg-white px-5 py-3 font-display font-black shadow-neo-sm transition hover:-translate-y-0.5"
              >
                {profile ? "Undang Pasangan" : "Punya Kode Undangan?"}
              </Link>
            </div>
          </div>

          <div id="fitur" className="relative mx-auto w-full max-w-[540px]">
            <div className="grid gap-4 sm:grid-cols-12">
              <div className="sm:col-span-7 rounded-3xl border-[2.5px] border-d2-dark bg-white p-4 shadow-neo">
                <div className="mb-3 flex items-center gap-2 font-display text-sm font-black sm:text-base">
                  <span className="grid h-8 w-8 place-items-center rounded-xl border-2 border-d2-dark bg-d2-butter">
                    <ClipboardList size={18} />
                  </span>
                  Transaksi Bersama
                </div>
                <div className="space-y-2 text-xs font-extrabold sm:text-sm tabular-nums">
                  <div className="flex items-center justify-between rounded-xl bg-d2-mint-light px-3 py-2">
                    <span className="flex items-center gap-2">
                      <TrendingUp size={15} className="text-emerald-700" />
                      Pemasukan
                    </span>
                    <b className="whitespace-nowrap">+Rp18,5jt</b>
                  </div>
                  <div className="flex items-center justify-between rounded-xl bg-d2-coral-light px-3 py-2">
                    <span className="flex items-center gap-2">
                      <TrendingDown size={15} className="text-d2-coral-dark" />
                      Pengeluaran
                    </span>
                    <b className="whitespace-nowrap">-Rp620rb</b>
                  </div>
                  <div className="flex items-center justify-between rounded-xl bg-d2-cream px-3 py-2">
                    <span className="flex items-center gap-2">
                      <ShoppingCart size={15} />
                      Belanja
                    </span>
                    <b className="whitespace-nowrap">-Rp1,1jt</b>
                  </div>
                  <div className="flex items-center justify-between rounded-xl bg-d2-cream px-3 py-2">
                    <span className="flex items-center gap-2">
                      <Utensils size={15} />
                      Makan
                    </span>
                    <b className="whitespace-nowrap">-Rp620rb</b>
                  </div>
                </div>
              </div>

              <div className="sm:col-span-5 flex flex-col gap-4">
                <div className="relative rounded-3xl border-[2.5px] border-d2-dark bg-d2-butter p-4 shadow-neo">
                  <p className="text-[11px] font-black tracking-wide text-d2-muted">
                    TARGET TABUNGAN
                  </p>
                  <h2 className="mt-1 flex items-center gap-1.5 font-display text-sm font-black sm:text-base">
                    <Target size={16} className="text-d2-coral-dark shrink-0" />
                    Liburan Berdua
                  </h2>
                  <div className="mt-3 h-3 overflow-hidden rounded-full border-2 border-d2-dark bg-white">
                    <div className="h-full w-[72%] rounded-full bg-d2-mint" />
                  </div>
                  <div className="mt-2 flex justify-between text-xs font-black tabular-nums">
                    <span>Rp7,2jt / Rp10jt</span>
                    <span>72%</span>
                  </div>
                </div>

                <div className="rounded-3xl border-[2.5px] border-d2-dark bg-white p-4 shadow-neo">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 font-display text-sm font-black">
                      <BarChart3 size={16} className="text-d2-coral-dark" />
                      Ringkasan
                    </span>
                    <button
                      type="button"
                      onClick={() => setHideBalance((hidden) => !hidden)}
                      className="inline-flex items-center gap-1 text-[11px] font-black text-d2-muted hover:text-d2-dark"
                      aria-label={hideBalance ? "Tampilkan saldo" : "Sensor saldo"}
                    >
                      {hideBalance ? <Eye size={13} /> : <EyeOff size={13} />}
                      {hideBalance ? "Lihat" : "Sensor"}
                    </button>
                  </div>
                  <div className="mt-3 space-y-1.5 text-xs font-bold tabular-nums">
                    <div className="flex justify-between">
                      <span className="text-d2-muted">Masuk</span>
                      <b>Rp18,5jt</b>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-d2-muted">Keluar</span>
                      <b>Rp7,2jt</b>
                    </div>
                    <div className="flex justify-between border-t border-d2-dark/15 pt-1.5">
                      <span>Sisa Saldo</span>
                      <b>{hideBalance ? "Rp •••••••" : "Rp11,3jt"}</b>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div id="cara-kerja" className="mt-16 sm:mt-20">
          <div className="mb-6 flex items-baseline justify-between gap-4 border-b-[2.5px] border-d2-dark pb-3">
            <h2 className="font-display text-lg font-black sm:text-xl">
              Alur pemakaian
            </h2>
            <span className="text-xs font-bold text-d2-muted">
              Bisa dipakai berdua atau sendiri dulu
            </span>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="flex items-start gap-3.5 rounded-2xl border-[2.5px] border-d2-dark bg-white p-4 shadow-neo-sm">
              <Image
                src="/mascots/landing-step-laptop.png"
                width={48}
                height={48}
                alt=""
                className="shrink-0 object-contain"
              />
              <div className="min-w-0">
                <h3 className="font-display text-sm font-black sm:text-base">
                  Buat ruang bersama
                </h3>
                <p className="mt-1 text-xs font-bold leading-relaxed text-d2-muted">
                  Daftar akun lalu kirim kode undangan ke pasangan untuk menyinkronkan catatan.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3.5 rounded-2xl border-[2.5px] border-d2-dark bg-white p-4 shadow-neo-sm">
              <Image
                src="/mascots/landing-step-clipboard.png"
                width={48}
                height={48}
                alt=""
                className="shrink-0 object-contain"
              />
              <div className="min-w-0">
                <h3 className="font-display text-sm font-black sm:text-base">
                  Catat &amp; pisahkan pembayar
                </h3>
                <p className="mt-1 text-xs font-bold leading-relaxed text-d2-muted">
                  Input manual atau scan struk, lengkap dengan info siapa yang membayar.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3.5 rounded-2xl border-[2.5px] border-d2-dark bg-white p-4 shadow-neo-sm">
              <Image
                src="/mascots/landing-step-target.png"
                width={48}
                height={48}
                alt=""
                className="shrink-0 object-contain"
              />
              <div className="min-w-0">
                <h3 className="font-display text-sm font-black sm:text-base">
                  Pantau budget &amp; tabungan
                </h3>
                <p className="mt-1 text-xs font-bold leading-relaxed text-d2-muted">
                  Atur batas belanja bulanan dan progres celengan target kalian berdua.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        id="mulai"
        className="border-y-[2.5px] border-d2-dark bg-d2-coral px-4 py-7 text-white sm:py-9"
      >
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 text-center sm:flex-row sm:justify-between sm:text-left">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/mascots/capy-couple-savings-hero.png"
              alt="Capy dan Bara"
              className="hidden h-20 w-24 object-contain sm:block"
            />
            <div>
              <h2 className="font-display text-xl font-black sm:text-2xl">
                Siap rapikan keuangan berdua?
              </h2>
              <p className="mt-1 text-sm font-bold text-white/90">
                Gratis dipakai langsung di browser atau Android.
              </p>
            </div>
          </div>
          <Link
            href={primaryHref}
            className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-2xl border-[2.5px] border-d2-dark bg-white px-6 py-3 font-display font-black text-d2-dark shadow-neo-sm transition hover:-translate-y-0.5"
          >
            {profile ? "Buka Dashboard" : "Daftar Gratis"}
          </Link>
        </div>
      </section>
    </main>
  );
}

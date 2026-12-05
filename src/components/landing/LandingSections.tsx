"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, BarChart3, Check, ClipboardList, EyeOff, ShoppingCart, Target, TrendingUp, TrendingDown, Utensils } from "lucide-react";
import { useCoupleWorkspace } from "@/hooks/useCoupleWorkspace";

export function LandingSections() {
  const { profile } = useCoupleWorkspace();
  const [hideBalance, setHideBalance] = useState(false);
  const primaryHref = profile ? "/dashboard" : "/register";

  return (
    <main className="flex-1">
      <section className="mx-auto max-w-6xl px-4 pb-10 pt-7 sm:px-6 sm:pb-14 sm:pt-12 lg:px-8 lg:pt-14">
        <div className="grid items-center gap-8 lg:grid-cols-[0.82fr_1.18fr] lg:gap-10">
          <div className="text-center lg:text-left">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border-2 border-d2-dark bg-d2-butter px-3.5 py-1.5 text-xs font-black shadow-neo-sm sm:mb-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/mascots/capy-heart-logo.png?v=3" alt="" aria-hidden="true" className="h-6 w-6 object-contain" /> Keuangan pasangan, lebih simpel
            </div>
            <h1 className="font-display text-4xl font-black leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              <span className="hidden lg:inline">Rencanakan </span><span className="lg:hidden">Satu ruang untuk </span><span className="inline-block rounded-2xl border-[2.5px] border-d2-dark bg-d2-mint px-2.5 shadow-neo-sm">Cuan</span>{" "}
              <span className="inline-block rounded-2xl border-[2.5px] border-d2-dark bg-d2-coral px-2.5 text-white shadow-neo-sm">Berdua</span>
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-sm font-bold leading-relaxed text-d2-muted sm:text-base lg:mx-0">
              Melodi - Couple Tracker membantu kamu dan pasangan mengatur pemasukan, pengeluaran, tabungan, dan goal bersama dengan cara yang sederhana, seru, dan bebas drama!
            </p>
            <div className="mt-6 grid gap-3 sm:flex sm:flex-wrap sm:justify-center lg:justify-start">
              <Link href={primaryHref} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border-[2.5px] border-d2-dark bg-d2-coral px-5 py-3 font-display font-black text-white shadow-neo-sm transition hover:-translate-y-0.5">
                {profile ? "Buka Dashboard" : "Mulai Gratis Sekarang"}<ArrowRight size={18} />
              </Link>
              <Link href={profile ? "/invite" : "/login"} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border-[2.5px] border-d2-dark bg-white px-5 py-3 font-display font-black shadow-neo-sm transition hover:-translate-y-0.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/mascots/capy-heart-logo.png?v=3" alt="" aria-hidden="true" className="h-7 w-7 object-contain" />{profile ? "Undang Pasangan" : "Punya Kode Undangan?"}
              </Link>
            </div>
          </div>

          <div id="fitur" className="relative mx-auto w-full max-w-[560px] py-2 sm:py-4">
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 top-4 overflow-hidden">
              <div className="absolute left-[3%] top-[22%] h-[68%] w-[68%] rotate-[-17deg] rounded-[46%_54%_64%_36%/65%_43%_57%_35%] bg-[#b2f4ce]" />
              <div className="absolute bottom-[3%] right-[2%] h-[24%] w-[52%] rounded-[60%_40%_29%_71%/68%_73%_27%_32%] bg-[#57d896]" />
              <div className="absolute bottom-[16%] right-[6%] h-[17%] w-[20%] rounded-full bg-[#89e9af]" />
            </div>
            <div className="relative grid gap-5 sm:block sm:min-h-[365px] sm:pt-2">
              <div className="relative z-10 sm:absolute sm:left-[4%] sm:top-0 sm:w-[57%] sm:rotate-[-7deg] rounded-3xl border-[9px] border-[#a8eec9] bg-white p-3 outline outline-2 outline-d2-dark [box-shadow:inset_0_0_0_2px_#222,4px_5px_0_2px_#222] sm:p-4">
                <div className="mb-3 flex items-center gap-2 font-display text-base font-black sm:text-lg"><span className="grid h-8 w-8 place-items-center rounded-lg bg-d2-butter"><ClipboardList size={20} /></span>Transaksi Bersama</div>
                <div className="space-y-2 text-xs font-extrabold sm:text-sm">
                  <div className="flex items-center justify-between rounded-xl bg-d2-mint px-3 py-2"><span className="flex items-center gap-2"><TrendingUp size={15} className="text-emerald-700" /> Pemasukan</span><b className="whitespace-nowrap">+Rp18,5jt</b></div>
                  <div className="flex items-center justify-between rounded-xl bg-d2-coral-light px-3 py-2"><span className="flex items-center gap-2"><TrendingDown size={15} className="text-d2-coral" /> Pengeluaran</span><b className="whitespace-nowrap">-Rp620rb</b></div>
                  <div className="flex items-center justify-between rounded-xl bg-d2-butter px-3 py-2"><span className="flex items-center gap-2"><ShoppingCart size={15} />Belanja</span><b className="whitespace-nowrap">-Rp1,1jt</b></div>
                  <div className="flex items-center justify-between rounded-xl bg-d2-cream px-3 py-2"><span className="flex items-center gap-2"><Utensils size={15} />Makan</span><b>-Rp620rb</b></div>
                </div>

              </div>
              <div className="grid gap-5 sm:contents">
                <div className="relative z-20 sm:absolute sm:right-[1%] sm:top-[15%] sm:w-[43%] sm:rotate-[7deg] rounded-3xl border-[2.5px] border-d2-dark bg-d2-lavender p-4 shadow-neo-sm sm:p-5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/mascots/capy-login-peek.png" alt="" aria-hidden="true" className="absolute -top-10 right-5 z-20 h-12 w-16 object-contain" />
                  <div className="flex items-start justify-between gap-2"><div><p className="text-xs font-black text-d2-muted">TARGET TABUNGAN</p><h2 className="mt-1 flex items-center gap-1 font-display text-sm font-black sm:text-base"><Target size={17} className="text-d2-coral" />Liburan Berdua</h2></div><Target size={22} /></div>
                  <div className="mt-3 h-3 overflow-hidden rounded-full border-2 border-d2-dark bg-white"><div className="h-full w-[72%] rounded-full bg-d2-mint" /></div>
                  <div className="mt-2 flex justify-between text-xs font-black"><span>Rp7,2jt / Rp10jt</span><span>72%</span></div>
                </div>
                <div className="relative z-30 sm:absolute sm:bottom-0 sm:right-[5%] sm:w-[63%] sm:-rotate-[4deg] rounded-3xl border-[9px] border-[#f4ef9e] bg-[#fffdf1] p-3 outline outline-2 outline-d2-dark [box-shadow:inset_0_0_0_2px_#222,4px_5px_0_2px_#222] sm:p-4">
                  <div className="flex items-center gap-2 font-display text-sm font-black sm:text-base"><BarChart3 size={19} className="text-d2-coral" />Laporan Bulanan</div>
                  <div className="mt-3 space-y-2 text-xs font-bold lg:pr-12">
                    <div className="flex justify-between"><span className="flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full bg-emerald-500" />Pemasukan</span><b>Rp18,5jt</b></div><div className="flex justify-between"><span className="flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full bg-d2-coral" />Pengeluaran</span><b>Rp7,2jt</b></div>
                    <div className="flex justify-between border-t border-d2-dark/15 pt-2"><span className="flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full bg-d2-butter" />Sisa Saldo</span><b>{hideBalance ? "Rp •••••••" : "Rp11,3jt"}</b></div>
                  </div>
                  <button type="button" onClick={() => setHideBalance((hidden) => !hidden)} className="mt-2 inline-flex items-center gap-1 text-[11px] font-black text-d2-muted" title="Sensor saldo"><EyeOff size={13} />{hideBalance ? "Tampilkan saldo" : "Sensor saldo"}</button>
                  <div className="absolute bottom-4 right-4 hidden items-end gap-1 lg:flex" aria-hidden="true"><span className="h-5 w-3 rounded-t border border-d2-dark bg-d2-mint" /><span className="h-8 w-3 rounded-t border border-d2-dark bg-d2-coral-light" /><span className="h-11 w-3 rounded-t border border-d2-dark bg-white" /></div>
                </div>
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/mascots/capy-couple-savings-hero.png" alt="Capybara pasangan menabung bersama" className="pointer-events-none relative mx-auto -mt-1 h-36 w-52 object-contain drop-shadow-md sm:absolute sm:-left-[3%] sm:bottom-0 sm:z-20 sm:mt-0 sm:h-28 sm:w-[34%]" />
            </div>
          </div>
        </div>

        <div className="mt-16 sm:mt-24">
          <div id="cara-kerja" className="mb-7 flex items-center gap-4 text-center sm:mb-8"><span className="h-px flex-1 bg-d2-dark/20" /><h2 className="shrink-0 rounded-full border-2 border-d2-dark bg-d2-butter px-4 py-2 font-display text-sm font-black shadow-neo-sm sm:text-base">Mulai dari sini</h2><span className="h-px flex-1 bg-d2-dark/20" /></div>
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_24px_minmax(0,1fr)_24px_minmax(0,1fr)] lg:items-stretch lg:gap-4">
            <div className="flex min-w-0 items-center gap-4 rounded-2xl border-[2.5px] border-d2-dark bg-[#baf4d6] p-3 shadow-neo-sm sm:p-4"><Image src="/mascots/landing-step-laptop.png" width={52} height={52} alt="" className="shrink-0 object-contain" /><div><h3 className="flex items-start gap-2 font-display font-black"><span className="shrink-0 grid h-5 w-5 place-items-center rounded-full border-2 border-d2-dark bg-white text-[10px] font-black">1</span>Buat Ruang Berdua</h3><p className="mt-1 text-xs font-bold leading-relaxed">Daftar gratis dan buat ruang keuangan untuk kamu dan pasangan.</p></div></div>
            <ArrowRight size={18} aria-hidden="true" className="hidden self-center justify-self-center lg:block" />
            <div className="flex min-w-0 items-center gap-4 rounded-2xl border-[2.5px] border-d2-dark bg-d2-lavender p-3 shadow-neo-sm sm:p-4"><Image src="/mascots/landing-step-clipboard.png" width={52} height={52} alt="" className="shrink-0 object-contain" /><div><h3 className="flex items-start gap-2 font-display font-black"><span className="shrink-0 grid h-5 w-5 place-items-center rounded-full border-2 border-d2-dark bg-white text-[10px] font-black">2</span>Catat &amp; Pantau</h3><p className="mt-1 text-xs font-bold leading-relaxed">Catat pemasukan dan pengeluaran bersama kapan saja.</p></div></div>
            <ArrowRight size={18} aria-hidden="true" className="hidden self-center justify-self-center lg:block" />
            <div className="flex min-w-0 items-center gap-4 rounded-2xl border-[2.5px] border-d2-dark bg-[#fbf5b0] p-3 shadow-neo-sm sm:p-4"><Image src="/mascots/landing-step-target.png" width={52} height={52} alt="" className="shrink-0 object-contain" /><div><h3 className="flex items-start gap-2 font-display font-black"><span className="shrink-0 grid h-5 w-5 place-items-center rounded-full border-2 border-d2-dark bg-white text-[10px] font-black">3</span>Capai Goal</h3><p className="mt-1 text-xs font-bold leading-relaxed">Rencanakan tabungan dan wujudkan tujuan kalian berdua.</p></div></div>
          </div>
        </div>
      </section>

      <section id="testimoni" className="border-y-[2.5px] border-d2-dark bg-d2-coral px-4 py-7 text-white sm:py-9">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 text-center sm:flex-row sm:justify-between sm:text-left">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/mascots/capy-couple-savings-hero.png" alt="Capy dan Bara" className="hidden h-20 w-24 object-contain sm:block" />
            <div><h2 className="font-display text-xl font-black sm:text-2xl">Yuk, atur keuangan bareng pasangan!</h2><p className="mt-1 text-sm font-bold text-white/90">Mulai gratis sekarang dan wujudkan rencana kalian berdua.</p></div>
          </div>
          <Link href={primaryHref} className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-2xl border-[2.5px] border-d2-dark bg-white px-5 py-3 font-display font-black text-d2-dark shadow-neo-sm">{profile ? "Buka Dashboard" : "Mulai Gratis"}<ArrowRight size={18} /></Link>
        </div>
      </section>
    </main>
  );
}

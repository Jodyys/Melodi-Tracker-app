"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, HeartHandshake, UserPlus } from "lucide-react";
import { CoupleMember } from "@/types/database";
import {
  CapyMiniIcon,
  CoupleCapyLoveIllustration,
} from "@/components/ui/BrandLogo";
import { NeoCard } from "@/components/ui/NeoDesignSystem";

interface DashboardOnboardingCardProps {
  hasCouple: boolean;
  members: CoupleMember[];
  language?: "id" | "en";
}

export function DashboardOnboardingCard({
  hasCouple,
  members,
  language = "id",
}: DashboardOnboardingCardProps) {
  if (!hasCouple) {
    return (
      <NeoCard className="bg-d2-butter p-6 sm:p-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="max-w-xl space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-d2-dark bg-white px-3 py-1 text-xs font-black text-d2-dark">
              <HeartHandshake size={14} />
              {language === "en" ? "Step 1: Connect Partner Account" : "Langkah 1: Hubungkan Akun Pasanganmu"}
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-black text-d2-dark inline-flex items-center gap-2 flex-wrap">
              <span>{language === "en" ? "Start financial journey together with Capy & Bara" : "Mulai perjalanan finansial berdua bareng Capy & Bara"}</span>
              <CapyMiniIcon variant="star" size={32} />
            </h2>
            <p className="text-sm font-bold text-d2-dark/80">
              {language === "en"
                ? "Create a new couple workspace and share your invite code with your partner, or enter the code they gave you."
                : "Buat couple workspace baru lalu bagikan kode undangan ke pasanganmu, atau masukkan kode undangan yang dikirim pasanganmu."}
            </p>
            <div className="pt-2">
              <Link
                href="/invite"
                className="inline-flex items-center gap-2 rounded-2xl border-[2.5px] border-d2-dark bg-d2-dark px-6 py-3.5 font-display text-sm font-black text-white shadow-neo-sm transition hover:-translate-y-0.5"
              >
                <UserPlus size={17} />
                <span>{language === "en" ? "Create or Join Couple Workspace" : "Buat atau Gabung Couple Workspace"}</span>
              </Link>
            </div>
          </div>
          <CoupleCapyLoveIllustration className="w-36 h-28 shrink-0" />
        </div>
      </NeoCard>
    );
  }

  if (members.length < 2) {
    return (
      <NeoCard className="bg-d2-butter p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-d2-dark bg-white shrink-0">
            <UserPlus size={18} />
          </div>
          <div>
            <p className="font-display text-sm font-black text-d2-dark">
              {language === "en"
                ? `Waiting for partner to join (${members.length}/2 connected)`
                : `Menunggu pasanganmu bergabung (${members.length}/2 terhubung)`}
            </p>
            <p className="text-xs font-bold text-d2-dark/75">
              {language === "en"
                ? "Share your unique invite code so you both can track finances together in real time."
                : "Bagikan kode undangan unik agar kalian berdua bisa mencatat keuangan secara real-time."}
            </p>
          </div>
        </div>
        <Link
          href="/invite"
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-d2-dark bg-d2-dark px-4 py-2 text-xs font-black text-white shrink-0"
        >
          <span>{language === "en" ? "Invite Partner" : "Undang Pasangan"}</span>
          <ArrowRight size={14} />
        </Link>
      </NeoCard>
    );
  }

  return null;
}


"use client";

import React from "react";
import { Check, Palette, Sparkles } from "lucide-react";
import { NeoCard } from "@/components/ui/NeoDesignSystem";
import { DesignTheme, useDesignTheme } from "@/hooks/useDesignTheme";
import { useLanguage } from "@/hooks/useLanguage";
import { cn } from "@/utils/cn";

export function DesignThemeSettingsCard() {
  const { theme, setTheme } = useDesignTheme();
  const { language } = useLanguage();

  const options: Array<{
    id: DesignTheme;
    name: string;
    badge: string;
    description: string;
  }> = [
    {
      id: "classic",
      name: "Melodi Classic",
      badge: language === "en" ? "Original" : "Bawaan",
      description:
        language === "en"
          ? "Warm cream canvas, coral & mint neobrutalist cards, and Capybara sticker navigation."
          : "Kanvas krem hangat, kartu neobrutalist coral & mint, serta navigasi stiker Capybara.",
    },
    {
      id: "creso",
      name: "Melodi Neo",
      badge: language === "en" ? "Modern" : "Modern",
      description:
        language === "en"
          ? "Crisp white pinstripe canvas, electric acid-lime balance card, lilac accents, and floating cobalt-blue pill nav."
          : "Kanvas putih pinstripe bersih, kartu saldo acid-lime elektrik, aksen lilac, dan bottom bar pil biru kobalt.",
    },
    {
      id: "joy",
      name: "Melodi Joy",
      badge: language === "en" ? "New" : "Baru",
      description:
        language === "en"
          ? "Soft sky-blue balance card, colorful quick icons, orange daily streak card, and golden-yellow floating nav."
          : "Kartu saldo gradasi biru lembut, ikon cepat warna-warni, kartu streak oranye, dan navigasi pil putih-emas.",
    },
  ];

  return (
    <NeoCard className="p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl border-2 border-[#0B0B0D] bg-[#CDFF00] text-[#0B0B0D]">
            <Palette size={18} />
          </div>
          <div>
            <h2 className="font-display text-lg font-black">
              {language === "en" ? "App Design Style" : "Gaya Desain Tampilan"}
            </h2>
            <p className="text-xs font-bold text-d2-muted">
              {language === "en"
                ? "Switch anytime between Melodi Classic, Neo, and Joy"
                : "Pilih 1 dari 3 gaya tampilan: Melodi Classic, Neo, atau Joy"}
            </p>
          </div>
        </div>
        <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-[#2219E3] px-3 py-1 text-[11px] font-bold text-white">
          <Sparkles size={12} />
          {theme === "creso" ? "Melodi Neo" : theme === "joy" ? "Melodi Joy" : "Classic"}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {options.map((opt) => {
          const active = theme === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => setTheme(opt.id)}
              className={cn(
                "group text-left rounded-3xl p-4 transition-all border-2",
                active
                  ? "border-[#0B0B0D] ring-2 ring-[#2219E3]/30 bg-white shadow-md"
                  : "border-[#0B0B0D]/15 bg-white/70 hover:border-[#0B0B0D]/50"
              )}
            >
              {/* MINI VISUAL MOCKUP PREVIEW */}
              {opt.id === "classic" ? (
                <div className="mb-3 overflow-hidden rounded-2xl border-2 border-[#141414] bg-[#FCF7E8] p-3">
                  <div className="rounded-xl border-2 border-[#141414] bg-[#EE6A5E] px-2.5 py-2 text-white">
                    <div className="h-2 w-16 rounded bg-white/80" />
                    <div className="mt-1.5 h-1.5 w-24 rounded bg-white/50" />
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-1.5">
                    <div className="rounded-xl border-2 border-[#141414] bg-[#5CE18B] p-2">
                      <div className="h-1.5 w-10 rounded bg-[#141414]/70" />
                      <div className="mt-1 h-2.5 w-14 rounded bg-[#141414]" />
                    </div>
                    <div className="rounded-xl border-2 border-[#141414] bg-[#DFC5FE] p-2">
                      <div className="h-1.5 w-10 rounded bg-[#141414]/70" />
                      <div className="mt-1 h-2.5 w-14 rounded bg-[#141414]" />
                    </div>
                  </div>
                </div>
              ) : opt.id === "creso" ? (
                <div className="mb-3 overflow-hidden rounded-2xl border-[1.5px] border-[#0B0B0D] creso-pinstripe p-3">
                  <div className="overflow-hidden rounded-xl border border-[#0B0B0D] bg-white">
                    <div className="relative px-2.5 py-1.5">
                      <div className="h-2 w-14 rounded bg-[#0B0B0D]" />
                      <div
                        className="absolute right-0 top-0 bottom-0 w-8 bg-[#A97BFF]"
                        style={{ clipPath: "polygon(30% 0, 100% 0, 100% 100%, 0 100%)" }}
                      />
                    </div>
                    <div className="border-t border-[#0B0B0D] bg-[#CDFF00] px-2.5 py-2 flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="h-3.5 w-3.5 rounded-full bg-[#0B0B0D]" />
                        <div className="h-2.5 w-16 rounded bg-[#0B0B0D]" />
                      </div>
                      <div className="h-3 w-4 rounded-sm border border-[#0B0B0D] bg-white" />
                    </div>
                  </div>
                  <div className="mt-2 mx-auto flex w-28 items-center justify-around rounded-full bg-[#2219E3] py-1 px-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#CDFF00]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-white/70" />
                    <span className="h-2 w-2 rounded-full bg-[#CDFF00]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-white/70" />
                    <span className="h-1.5 w-1.5 rounded-full bg-[#FF2B7A]" />
                  </div>
                </div>
              ) : (
                <div className="mb-3 overflow-hidden rounded-2xl border border-black/10 bg-[#F7F7F9] p-3">
                  <div className="rounded-xl bg-gradient-to-br from-white to-[#DFF2FF] p-2.5 shadow-xs">
                    <div className="h-2 w-12 rounded bg-[#9CA3AF]" />
                    <div className="mt-1.5 h-3 w-20 rounded bg-[#1A1A22]" />
                  </div>
                  <div className="mt-2 rounded-xl bg-gradient-to-r from-[#FF9F1C] to-[#EE6C00] p-2 flex items-center justify-between">
                    <div className="h-2 w-12 rounded bg-white/90" />
                    <span className="h-3 w-3 rounded-full bg-white" />
                  </div>
                  <div className="mt-2 mx-auto flex w-28 items-center justify-around rounded-full bg-white py-1 px-2 shadow-xs">
                    <span className="h-2 w-4 rounded-full bg-[#F6C945]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-[#9CA3AF]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#F6C945]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-[#9CA3AF]" />
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-display text-base font-black text-[#0B0B0D]">
                    {opt.name}
                  </span>
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[10px] font-extrabold",
                      opt.id === "creso"
                        ? "bg-[#CDFF00] text-[#0B0B0D] border border-[#0B0B0D]"
                        : "bg-d2-cream text-d2-dark border border-d2-dark/30"
                    )}
                  >
                    {opt.badge}
                  </span>
                </div>
                <span
                  className={cn(
                    "flex h-6 w-6 items-center justify-center rounded-full border-2 transition",
                    active
                      ? "border-[#0B0B0D] bg-[#2219E3] text-white"
                      : "border-[#0B0B0D]/20 bg-white text-transparent"
                  )}
                >
                  <Check size={13} strokeWidth={3} />
                </span>
              </div>

              <p className="mt-1.5 text-xs font-semibold text-[#6B7280] leading-relaxed">
                {opt.description}
              </p>
            </button>
          );
        })}
      </div>
    </NeoCard>
  );
}

"use client";

import React, { useState } from "react";
import { Shuffle } from "lucide-react";
import {
  CapyAnimatedSticker,
  CapyAnimatedVariant,
  CAPY_ANIMATED_CONFIG,
} from "@/components/ui/BrandLogo";
import { cn } from "@/utils/cn";

const COMPANION_TIPS: Record<
  CapyAnimatedVariant,
  { title: string; quote: string; badge: string; bgBadge: string }
> = {
  scooter: {
    title: "Capy Rider: Gas Cuan Berdua!",
    quote:
      "Tancap gas nabung bareng doi! Tiap sisa budget bulanan langsung alihin ke tabungan liburan atau DP rumah! 🛵💨",
    badge: "Target Cepat",
    bgBadge: "bg-d2-butter",
  },
  float: {
    title: "Capy Santai: Finansial Adem",
    quote:
      "Cuan aman, pikiran tenang~ Nikmati prosesnya berdua tanpa stres finansial, santai kayak di pelampung! 🛟🥥",
    badge: "Chill & Cuan",
    bgBadge: "bg-d2-mint",
  },
  frogRain: {
    title: "Capy Kodok: Dana Darurat",
    quote:
      "Sedia payung sebelum hujan! Pastikan dana darurat berdua aman untuk kebutuhan tak terduga! 🐸🌧️",
    badge: "Safety First",
    bgBadge: "bg-d2-lavender",
  },
  croc: {
    title: "Capy Croc: Pelan Tapi Pasti",
    quote:
      "Jalan bareng pelan tapi pasti! Konsistensi kecil setiap hari bakal jadi bukit tabungan yang besar! 🐊✨",
    badge: "Konsisten",
    bgBadge: "bg-d2-mint",
  },
  bobaSip: {
    title: "Capy Boba: Jajan Tanpa Suudzon",
    quote:
      "Jajan boba favorit bareng doi tetap sah, yang penting tercatat di Couple Tracker dan masuk pos hiburan! 🧋🤎",
    badge: "Self Reward",
    bgBadge: "bg-d2-coral-light",
  },
  donut: {
    title: "Capy Donut: Manisnya Cuan Bersama",
    quote:
      "Manisnya melihat saldo tabungan impian berdua bertumbuh! Jangan lupa apresiasi usaha pasanganmu ya! 🍩🍓",
    badge: "Romantis",
    bgBadge: "bg-d2-coral-light",
  },
  turtle: {
    title: "Capy Kura: Sabar Menuju Impian",
    quote:
      "Nggak perlu buru-buru, yang penting disiplin catat bon dan saling support satu sama lain! 🐢💚",
    badge: "Disiplin",
    bgBadge: "bg-d2-butter",
  },
  fries: {
    title: "Capy Kentang: Ngemil Cermat",
    quote:
      "Masak atau ngemil bareng di rumah seringkali lebih hemat dan romantis dibanding nongkrong mahal! 🍟👩‍🍳",
    badge: "Hemat Cerdas",
    bgBadge: "bg-d2-butter",
  },
  orange: {
    title: "Capy Jeruk: Catatan Transparan",
    quote:
      "Keuangan transparan bikin hubungan makin seger dan langgeng tanpa drama salah paham! 🍊💛",
    badge: "Transparan",
    bgBadge: "bg-d2-mint",
  },
  avocado: {
    title: "Capy Alpukat: Investasi Matang",
    quote:
      "Pilah pengeluaran 'Kebutuhan' vs 'Keinginan'. Investasi kebahagiaan jangka panjang berdua makin matang! 🥑🥕",
    badge: "Mindful",
    bgBadge: "bg-d2-lavender",
  },
  fishSquad: {
    title: "Capy Squad: Tim Pasangan Hebat",
    quote:
      "Kalian adalah partner satu tim! Sukses finansial berdua diraih lewat kerja sama dan komunikasi terbuka! 🐟🤝",
    badge: "Couple Goals",
    bgBadge: "bg-d2-coral-light",
  },
};

const VARIANT_LIST: CapyAnimatedVariant[] = [
  "scooter",
  "float",
  "frogRain",
  "croc",
  "bobaSip",
  "donut",
  "turtle",
  "fries",
  "orange",
  "avocado",
  "fishSquad",
];

export function CapyCompanionCard({
  className,
  initialVariant = "scooter",
}: {
  className?: string;
  initialVariant?: CapyAnimatedVariant;
}) {
  const [currentIdx, setCurrentIdx] = useState(
    VARIANT_LIST.indexOf(initialVariant) >= 0
      ? VARIANT_LIST.indexOf(initialVariant)
      : 0
  );
  const [isWiggling, setIsWiggling] = useState(false);

  const activeVariant = VARIANT_LIST[currentIdx];
  const tip = COMPANION_TIPS[activeVariant];
  const config = CAPY_ANIMATED_CONFIG[activeVariant];

  const handleNextVariant = () => {
    setIsWiggling(true);
    setCurrentIdx((prev) => (prev + 1) % VARIANT_LIST.length);
    setTimeout(() => setIsWiggling(false), 500);
  };

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl sm:rounded-3xl border-[2.5px] border-d2-dark bg-white p-4 sm:p-5 shadow-neo transition-all",
        className
      )}
    >
      <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-4">
        {/* Animated Capybara Mascot with Tactile Click Interaction */}
        <button
          type="button"
          onClick={handleNextVariant}
          title="Klik Capy untuk ganti karakter & animasi!"
          className="group relative flex flex-col items-center justify-center cursor-pointer shrink-0 bg-transparent border-0 p-0"
        >
          <div
            className={cn(
              "relative flex items-center justify-center p-2 rounded-2xl border-2 border-d2-dark bg-d2-cream shadow-neo-sm transition-transform group-hover:scale-105 active:scale-95",
              isWiggling && "animate-bounce"
            )}
          >
            <CapyAnimatedSticker
              variant={activeVariant}
              size="md"
              interactive={false}
              className="w-16 h-16 sm:w-20 sm:h-20"
            />
          </div>
          <span className="mt-1 text-[10px] font-black text-d2-muted group-hover:text-d2-dark transition">
            Klik Capy ✨
          </span>
        </button>

        {/* Content & Quote */}
        <div className="flex-1 min-w-0 text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-1.5">
            <span
              className={cn(
                "rounded-full border-2 border-d2-dark px-2.5 py-0.5 text-[10px] font-black text-d2-dark shadow-neo-sm",
                tip.bgBadge
              )}
            >
              {tip.badge}
            </span>
            <span className="text-[11px] font-bold text-d2-muted">
              {currentIdx + 1} dari {VARIANT_LIST.length} Maskot
            </span>
          </div>

          <h3 className="font-display text-sm sm:text-base font-extrabold text-d2-dark leading-tight">
            {tip.title}
          </h3>

          <p className="mt-1.5 text-xs sm:text-sm font-bold text-d2-dark/85 leading-relaxed">
            &ldquo;{tip.quote}&rdquo;
          </p>

          <div className="mt-3 flex items-center justify-center sm:justify-start gap-2">
            <button
              type="button"
              onClick={handleNextVariant}
              className="inline-flex items-center gap-1.5 rounded-xl border-2 border-d2-dark bg-d2-butter px-3 py-1.5 text-xs font-black text-d2-dark shadow-neo-sm hover:bg-d2-butter-warm active:translate-y-0.5 transition"
            >
              <Shuffle size={13} strokeWidth={2.5} />
              <span>Ganti Capy ({config.label.split(" ")[1] || "Ganti"})</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}


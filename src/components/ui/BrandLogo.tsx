import React from "react";
import { cn } from "@/utils/cn";
import { Profile } from "@/types/database";

export type CapyMascotPose =
  | "love"
  | "squad"
  | "yuzu"
  | "boba"
  | "laptop"
  | "leaf"
  | "onsen"
  | "ducky"
  | "guard"
  | "bread"
  | "sleep"
  | "box1"
  | "box2"
  | "box3"
  | "box4"
  | "box5"
  | "box6"
  | "box7"
  | "box8"
  | "box9"
  // New Animated Mascot Poses from User Sticker Pack
  | "scooter"
  | "float"
  | "frogRain"
  | "croc"
  | "bobaSip"
  | "donut"
  | "turtle"
  | "fries"
  | "orange"
  | "avocado"
  | "fishSquad";

export const CAPY_MASCOT_FILES: Record<CapyMascotPose, string> = {
  love: "/mascots/capy-hold-love.png",
  squad: "/mascots/capy-squad-love.png",
  yuzu: "/mascots/capy-yuzu-hood.png",
  boba: "/mascots/capy-boba-love.png",
  laptop: "/mascots/capy-laptop.png",
  leaf: "/mascots/capy-leaf-love.png",
  onsen: "/mascots/capy-onsen.png",
  ducky: "/mascots/capy-ducky.png",
  guard: "/mascots/capy-guard.png",
  bread: "/mascots/capy-bread.png",
  sleep: "/mascots/capy-sleep.png",
  box1: "/mascots/capy-box-1.png",
  box2: "/mascots/capy-box-2.png",
  box3: "/mascots/capy-box-3.png",
  box4: "/mascots/capy-box-4.png",
  box5: "/mascots/capy-box-5.png",
  box6: "/mascots/capy-box-6.png",
  box7: "/mascots/capy-box-7.png",
  box8: "/mascots/capy-box-8.png",
  box9: "/mascots/capy-box-9.png",
  // New Mascot File Mappings
  scooter: "/mascots/capy-scooter-ride.png",
  float: "/mascots/capy-float-relax.png",
  frogRain: "/mascots/capy-frog-rain.png",
  croc: "/mascots/capy-croc-ride.png",
  bobaSip: "/mascots/capy-boba-sip.png",
  donut: "/mascots/capy-donut-dip.png",
  turtle: "/mascots/capy-turtle-ride.png",
  fries: "/mascots/capy-fries-snack.png",
  orange: "/mascots/capy-orange-hug.png",
  avocado: "/mascots/capy-avocado-hug.png",
  fishSquad: "/mascots/capy-fish-squad.png",
};

export const CAPY_AVATAR_PRESETS: Array<{
  id: string;
  label: string;
  src: string;
}> = [
  { id: "capy:box1", label: "Capy Shy", src: "/mascots/capy-box-1.png?v=4" },
  { id: "capy:box2", label: "Capy Peek", src: "/mascots/capy-box-2.png?v=4" },
  { id: "capy:box3", label: "Capy Glare", src: "/mascots/capy-box-3.png?v=4" },
  { id: "capy:box4", label: "Capy Chill", src: "/mascots/capy-box-4.png?v=4" },
  { id: "capy:box5", label: "Capy Tilt", src: "/mascots/capy-box-5.png?v=4" },
  { id: "capy:box6", label: "Capy Pout", src: "/mascots/capy-box-6.png?v=4" },
  { id: "capy:box7", label: "Capy Happy", src: "/mascots/capy-box-7.png?v=4" },
  { id: "capy:box8", label: "Capy Look", src: "/mascots/capy-box-8.png?v=4" },
  { id: "capy:box9", label: "Capy Munch", src: "/mascots/capy-box-9.png?v=4" },
  // New Illustrated Avatar Presets
  { id: "capy:scooter", label: "Capy Scooter 🛵", src: "/mascots/capy-scooter-ride.png" },
  { id: "capy:float", label: "Capy Chill Float 🛟", src: "/mascots/capy-float-relax.png" },
  { id: "capy:frogRain", label: "Capy Frog Rain 🐸", src: "/mascots/capy-frog-rain.png" },
  { id: "capy:croc", label: "Capy Croc Ride 🐊", src: "/mascots/capy-croc-ride.png" },
  { id: "capy:bobaSip", label: "Capy Boba Sip 🧋", src: "/mascots/capy-boba-sip.png" },
  { id: "capy:donut", label: "Capy Donut 🍩", src: "/mascots/capy-donut-dip.png" },
  { id: "capy:turtle", label: "Capy Turtle 🐢", src: "/mascots/capy-turtle-ride.png" },
  { id: "capy:fries", label: "Capy Fries 🍟", src: "/mascots/capy-fries-snack.png" },
  { id: "capy:orange", label: "Capy Orange 🍊", src: "/mascots/capy-orange-hug.png" },
  { id: "capy:avocado", label: "Capy Avocado 🥑", src: "/mascots/capy-avocado-hug.png" },
  { id: "capy:fishSquad", label: "Capy Fish Squad 🐟", src: "/mascots/capy-fish-squad.png" },
];

interface BrandLogoProps {
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
  taglineText?: string;
  className?: string;
}

export type CapyMiniVariant =
  | "hearts"
  | "bday"
  | "guitar"
  | "star"
  | "wave"
  | "cool"
  | "boss"
  | "boba"
  | "strawberry"
  | "frog"
  | "donut";

export const CAPY_MINI_FILES: Record<CapyMiniVariant, string> = {
  hearts: "/mascots/capy-mini-hearts.png",
  bday: "/mascots/capy-mini-bday.png",
  guitar: "/mascots/capy-mini-guitar.png",
  star: "/mascots/capy-mini-star.png",
  wave: "/mascots/capy-mini-wave.png",
  cool: "/mascots/capy-mini-cool.png",
  boss: "/mascots/capy-mini-boss.png",
  boba: "/mascots/capy-mini-boba.png",
  strawberry: "/mascots/capy-mini-strawberry.png",
  frog: "/mascots/capy-mini-frog.png",
  donut: "/mascots/capy-mini-donut.png",
};

export const CAPY_MINI_VARIANTS: CapyMiniVariant[] = [
  "cool",
  "boss",
  "boba",
  "strawberry",
  "frog",
  "donut",
  "guitar",
  "star",
  "wave",
  "bday",
];

export function getCapyVariantForName(name?: string): CapyMiniVariant {
  if (!name || !name.trim()) return "cool";
  let hash = 0;
  const clean = name.trim().toLowerCase();
  for (let i = 0; i < clean.length; i++) {
    hash = (hash << 5) - hash + clean.charCodeAt(i);
    hash |= 0;
  }
  const idx = Math.abs(hash) % CAPY_MINI_VARIANTS.length;
  return CAPY_MINI_VARIANTS[idx];
}

/**
 * Inline Mini Capybara Icon (replaces the ugly default OS beaver emoji 🦫 in buttons, pills, and headings)
 */
export function CapyMiniIcon({
  variant = "hearts",
  size = 22,
  className,
}: {
  variant?: CapyMiniVariant;
  size?: number;
  className?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={CAPY_MINI_FILES[variant]}
      alt="Capybara"
      width={size}
      height={size}
      draggable={false}
      style={{ width: size, height: size }}
      className={cn(
        "inline-block object-contain align-middle select-none shrink-0",
        className
      )}
    />
  );
}

/**
 * Reusable Capybara Pose Sticker using the user's custom Capybara pack
 */
export function CapyMoodSticker({
  pose = "yuzu",
  className,
  alt = "Capybara Mascot",
}: {
  pose?: CapyMascotPose;
  className?: string;
  alt?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={CAPY_MASCOT_FILES[pose]}
      alt={alt}
      draggable={false}
      className={cn("object-contain select-none", className)}
    />
  );
}

export type CapyAnimatedVariant =
  | "scooter"
  | "float"
  | "frogRain"
  | "croc"
  | "bobaSip"
  | "donut"
  | "turtle"
  | "fries"
  | "orange"
  | "avocado"
  | "fishSquad";

export const CAPY_ANIMATED_CONFIG: Record<
  CapyAnimatedVariant,
  { src: string; animationClass: string; label: string; defaultBubble: string }
> = {
  scooter: {
    src: "/mascots/capy-scooter-ride.png",
    animationClass: "animate-capy-scooter",
    label: "Capy Ngebut Cari Cuan",
    defaultBubble: "Gas cuan berdua! 🛵💨",
  },
  float: {
    src: "/mascots/capy-float-relax.png",
    animationClass: "animate-capy-float",
    label: "Capy Santai di Pelampung",
    defaultBubble: "Cuan aman, santai dulu~ 🛟🥥",
  },
  frogRain: {
    src: "/mascots/capy-frog-rain.png",
    animationClass: "animate-capy-rain",
    label: "Capy Jas Hujan Kodok",
    defaultBubble: "Dana darurat sedia sebelum hujan! 🐸🌧️",
  },
  croc: {
    src: "/mascots/capy-croc-ride.png",
    animationClass: "animate-capy-croc",
    label: "Capy Naik Buaya Ramah",
    defaultBubble: "Tenang, jalan bareng pelan tapi pasti! 🐊✨",
  },
  bobaSip: {
    src: "/mascots/capy-boba-sip.png",
    animationClass: "animate-capy-sip",
    label: "Capy Minum Boba",
    defaultBubble: "Jajan boba bareng tetap sesuai budget! 🧋🤎",
  },
  donut: {
    src: "/mascots/capy-donut-dip.png",
    animationClass: "animate-capy-donut",
    label: "Capy Nyemplung Donat",
    defaultBubble: "Manisnya nabung bareng doi! 🍩🍓",
  },
  turtle: {
    src: "/mascots/capy-turtle-ride.png",
    animationClass: "animate-capy-turtle",
    label: "Capy Santai Naik Kura-kura",
    defaultBubble: "Pelan tapi konsisten sampai tujuan! 🐢💚",
  },
  fries: {
    src: "/mascots/capy-fries-snack.png",
    animationClass: "animate-capy-wobble",
    label: "Capy Makan Kentang Goreng",
    defaultBubble: "Ngemil hemat, dompet sehat! 🍟😋",
  },
  orange: {
    src: "/mascots/capy-orange-hug.png",
    animationClass: "animate-capy-wobble",
    label: "Capy Peluk Jeruk",
    defaultBubble: "Segernya rekap keuangan berdua! 🍊💛",
  },
  avocado: {
    src: "/mascots/capy-avocado-hug.png",
    animationClass: "animate-capy-bounce",
    label: "Capy Peluk Alpukat",
    defaultBubble: "Investasi masa depan makin matang! 🥑🥕",
  },
  fishSquad: {
    src: "/mascots/capy-fish-squad.png",
    animationClass: "animate-capy-wobble",
    label: "Capy Squad Ikan",
    defaultBubble: "Satu tim, satu tujuan cuan! 🐟🤝",
  },
};

interface CapyAnimatedStickerProps {
  variant?: CapyAnimatedVariant;
  size?: "sm" | "md" | "lg" | "xl" | number;
  className?: string;
  bubbleText?: string;
  showBubble?: boolean;
  interactive?: boolean;
  alt?: string;
}

/**
 * Animated Capybara Sticker Component
 * Features continuous physics-inspired movements (scooter drive, water float, rain bob, etc.)
 * with optional speech bubble and tactile touch animations.
 */
export function CapyAnimatedSticker({
  variant = "scooter",
  size = "md",
  className,
  bubbleText,
  showBubble = false,
  interactive = true,
  alt,
}: CapyAnimatedStickerProps) {
  const config = CAPY_ANIMATED_CONFIG[variant];
  const sizeMap = {
    sm: "w-12 h-12",
    md: "w-20 h-20",
    lg: "w-28 h-28",
    xl: "w-36 h-36",
  };

  const dimensionClass = typeof size === "number" ? "" : sizeMap[size];
  const inlineStyle =
    typeof size === "number" ? { width: size, height: size } : undefined;

  return (
    <div
      className={cn(
        "relative inline-flex flex-col items-center select-none group",
        interactive && "cursor-pointer active:scale-95 transition-transform"
      )}
      style={inlineStyle}
    >
      {showBubble && (
        <div className="absolute -top-9 z-20 whitespace-nowrap rounded-full border-2 border-d2-dark bg-white px-2.5 py-0.5 text-[10px] font-black text-d2-dark shadow-neo-sm animate-bounce">
          {bubbleText || config.defaultBubble}
          <div className="absolute left-1/2 -bottom-1.5 -translate-x-1/2 w-2 h-2 rotate-45 bg-white border-r-2 border-b-2 border-d2-dark" />
        </div>
      )}

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={config.src}
        alt={alt || config.label}
        draggable={false}
        className={cn(
          "w-full h-full object-contain drop-shadow-sm select-none",
          config.animationClass,
          dimensionClass,
          className
        )}
      />
    </div>
  );
}

/**
 * Main Melodi Capybara Mascot Logo (Capybara Holding Red Heart Love)
 */
export function CapybaraMascotSvg({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative flex items-center justify-center w-full h-full bg-[#FFF7EC] pt-1",
        className
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/mascots/capy-hold-love.png?v=2"
        alt="Melodi Capybara Love Logo"
        draggable={false}
        className="w-full h-full object-contain object-bottom select-none"
      />
    </div>
  );
}

/**
 * Cute Capybara with Headphones working on a Laptop
 * Used in the top-right of the Coral Hero Header Banner
 */
export function CapyLaptopIllustration({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative flex items-center justify-center w-24 h-20 select-none",
        className
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/mascots/capy-laptop.png"
        alt="Capybara Working on Laptop"
        draggable={false}
        className="w-full h-full object-contain drop-shadow-sm select-none"
      />
    </div>
  );
}

/**
 * Twin Couple Capybaras (Boba Love Capy & Leaf Love Bara)
 * Used in the Lavender AI Summary Card & Couple Workspace cards!
 */
export function CoupleCapyLoveIllustration({
  className,
}: {
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative inline-flex items-end justify-center -space-x-2 w-24 h-16 select-none shrink-0",
        className
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/mascots/capy-boba-love.png"
        alt="Capy Boba Love"
        draggable={false}
        className="h-full w-auto object-contain z-10 select-none"
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/mascots/capy-leaf-love.png"
        alt="Bara Leaf Love"
        draggable={false}
        className="h-[92%] w-auto object-contain select-none"
      />
    </div>
  );
}

export function BrandLogo({
  size = "md",
  showTagline = false,
  taglineText,
  className,
}: BrandLogoProps) {
  const iconDimensions =
    size === "sm" ? "w-10 h-10" : size === "lg" ? "w-16 h-16" : "w-12 h-12";
  const textClass =
    size === "sm" ? "text-lg" : size === "lg" ? "text-2xl" : "text-xl";

  return (
    <div
      className={cn("inline-flex items-center gap-2.5 select-none", className)}
    >
      <div
        className={cn(
          "relative flex items-center justify-center rounded-2xl border-[2.5px] border-d2-dark overflow-hidden bg-d2-cream shadow-neo-sm transition-transform duration-200 hover:-translate-y-0.5",
          iconDimensions
        )}
      >
        <CapybaraMascotSvg />
      </div>
      <div className="flex flex-col">
        <span
          className={cn(
            "font-display font-extrabold tracking-tight text-d2-dark leading-none",
            textClass
          )}
        >
          Melodi<span className="text-d2-coral"> - Couple Tracker</span>
        </span>
        {showTagline && (
          <span className="block text-[10px] sm:text-[11px] font-bold text-d2-muted leading-tight mt-0.5 whitespace-nowrap">
            {taglineText || ""}
          </span>
        )}
      </div>
    </div>
  );
}

interface PartnerAvatarProps {
  profile?: Partial<Profile> | null;
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
  showRing?: boolean;
}

export function PartnerAvatar({
  profile,
  size = "md",
  className,
  showRing = true,
}: PartnerAvatarProps) {
  const sizeClass =
    size === "xs"
      ? "w-6 h-6 text-xs"
      : size === "sm"
      ? "w-8 h-8 text-sm"
      : size === "lg"
      ? "w-14 h-14 text-2xl"
      : "w-10 h-10 text-base";

  const bgColor = profile?.avatar_color || "#5CE18B";
  const emoji = profile?.avatar_emoji || "🦫";
  const initials = (profile?.full_name || "P")
    .trim()
    .split(" ")
    .map((s) => s[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div
      style={{ backgroundColor: bgColor }}
      title={profile?.full_name || "Partner"}
      className={cn(
        "inline-flex items-center justify-center rounded-full font-bold text-d2-dark select-none shrink-0 overflow-hidden",
        showRing && "border-2 border-d2-dark shadow-neo-sm",
        sizeClass,
        className
      )}
    >
      {emoji === "🦫" ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src="/mascots/capy-hold-love.png?v=2"
          alt={initials}
          draggable={false}
          className="w-full h-full object-contain object-bottom pt-1 select-none"
        />
      ) : emoji.startsWith("capy:") ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={
            CAPY_AVATAR_PRESETS.find((p) => p.id === emoji)?.src ||
            `/mascots/capy-${emoji.replace("capy:", "")}.png?v=4`
          }
          alt={initials}
          draggable={false}
          className="w-full h-full object-contain object-bottom pt-0.5 select-none"
        />
      ) : (
        <span role="img" aria-label={initials}>
          {emoji}
        </span>
      )}
    </div>
  );
}

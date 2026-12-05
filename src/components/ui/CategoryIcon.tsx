import React from "react";
import {
  Briefcase,
  Car,
  Coins,
  Gamepad2,
  Gift,
  GraduationCap,
  Heart,
  HeartPulse,
  Home,
  Laptop,
  MoreHorizontal,
  Plane,
  Receipt,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  Trophy,
  Utensils,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/utils/cn";

const ICON_MAP: Record<string, LucideIcon> = {
  Utensils,
  Car,
  ShoppingBag,
  Gamepad2,
  Receipt,
  HeartPulse,
  Sparkles,
  GraduationCap,
  Plane,
  MoreHorizontal,
  Briefcase,
  Trophy,
  Store,
  Gift,
  Laptop,
  Coins,
  ShieldCheck,
  Heart,
  Home,
  Wallet,
};

const DREAM_ICON_SPRITE_CELLS: Record<string, { column: number; row: number }> = {
  "dream:vacation": { column: 0, row: 0 },
  "dream:emergency": { column: 1, row: 0 },
  "dream:laptop": { column: 2, row: 0 },
  "dream:wedding": { column: 0, row: 1 },
  "dream:home": { column: 1, row: 1 },
  "dream:couple": { column: 2, row: 1 },
};

export const CAPY_CATEGORY_STICKERS = [
  // Food & Drinks
  { id: "capy:watermelon", label: "Makan Semangka ??", src: "/mascots/categories/capy-cat-watermelon.png" },
  { id: "capy:pizza", label: "Piknik Pizza ??", src: "/mascots/categories/capy-cat-pizza.png" },
  { id: "capy:chef", label: "Koki Memasak ??", src: "/mascots/categories/capy-cat-chef.png" },
  { id: "capy:cocoa", label: "Cokelat Hangat ?", src: "/mascots/categories/capy-cat-cocoa.png" },
  // Transportation & Vehicles
  { id: "capy:car", label: "Mobil Pink", src: "/mascots/capy-avatar-car-clean.png" },
  { id: "capy:scooter-fast", label: "Skuter Cepat ??", src: "/mascots/categories/capy-cat-scooter-fast.png" },
  { id: "capy:unicycle", label: "Sepeda Roda Satu ??", src: "/mascots/categories/capy-cat-unicycle.png" },
  // Shopping & Lifestyle
  { id: "capy:cool", label: "Kacamata Hitam ??", src: "/mascots/categories/capy-cat-cool.png" },
  // Entertainment & Music
  { id: "capy:guitar", label: "Gitar Listrik ??", src: "/mascots/categories/capy-cat-guitar.png" },
  { id: "capy:party", label: "Pesta & Terompet ??", src: "/mascots/categories/capy-cat-party.png" },
  { id: "capy:headphones", label: "Headphone Musik ??", src: "/mascots/categories/capy-cat-headphones.png" },
  { id: "capy:speaker", label: "Speaker Musik ??", src: "/mascots/categories/capy-cat-speaker.png" },
  { id: "capy:breakdance", label: "Breakdance ??", src: "/mascots/categories/capy-cat-breakdance.png" },
  { id: "capy:elvis", label: "Bintang Rock Elvis ??", src: "/mascots/categories/capy-cat-elvis.png" },
  // Bills & Living
  { id: "capy:bed", label: "Tidur di Kasur ???", src: "/mascots/categories/capy-cat-bed.png" },
  // Health & Fitness
  { id: "capy:muscle", label: "Otot Sehat & Gym ??", src: "/mascots/categories/capy-cat-muscle.png" },
  // Personal Care & Beauty
  { id: "capy:rapunzel", label: "Rambut Cantik Rapunzel ?????", src: "/mascots/categories/capy-cat-rapunzel.png" },
  { id: "capy:beach", label: "Santai di Pantai ???", src: "/mascots/categories/capy-cat-beach.png" },
  { id: "capy:hammock", label: "Tidur di Ayunan ??", src: "/mascots/categories/capy-cat-hammock.png" },
  // Education & Arts
  { id: "capy:painter", label: "Pelukis / Belajar ??", src: "/mascots/categories/capy-cat-painter.png" },
  // Travel & Adventure
  { id: "capy:scuba", label: "Menyelam / Liburan ??", src: "/mascots/categories/capy-cat-scuba.png" },
  { id: "capy:titanic", label: "Kapal Titanic Berdua ??", src: "/mascots/categories/capy-cat-titanic.png" },
  // Romance & Kisses
  { id: "capy:kisses", label: "Ciuman Cinta ??", src: "/mascots/categories/capy-cat-kisses.png" },
  // Business & Superhero
  { id: "capy:superhero", label: "Pahlawan Terbang ?????", src: "/mascots/categories/capy-cat-superhero.png" },
];

export function getCategoryCapySrc(iconName?: string, categoryName?: string): string | null {
  if (!iconName && !categoryName) return "/mascots/categories/capy-cat-cocoa.png";

  const normalizedCategory = categoryName?.trim().toLowerCase();
  const legacyDefaultSticker: Record<string, { sticker: string; art: string }> = {
    bills: { sticker: "capy:bed", art: "bills" },
    education: { sticker: "capy:painter", art: "education" },
    entertainment: { sticker: "capy:guitar", art: "entertainment" },
    "food & drinks": { sticker: "capy:watermelon", art: "food-drinks" },
    health: { sticker: "capy:muscle", art: "health" },
    "personal care": { sticker: "capy:rapunzel", art: "personal-care" },
    shopping: { sticker: "capy:cool", art: "shopping" },
    transportation: { sticker: "capy:car", art: "transportation" },
    travel: { sticker: "capy:scuba", art: "travel" },
    salary: { sticker: "capy:elvis", art: "salary" },
    bonus: { sticker: "capy:party", art: "bonus" },
    business: { sticker: "capy:superhero", art: "business" },
    gift: { sticker: "capy:kisses", art: "gift" },
    freelance: { sticker: "capy:headphones", art: "freelance" },
  };

  // Old seeded categories stored their default mascot as a capy:* sticker id.
  // Map only that exact default pairing so user-selected stickers stay intact.
  const legacyDefault = normalizedCategory ? legacyDefaultSticker[normalizedCategory] : undefined;
  if (legacyDefault && iconName === legacyDefault.sticker) {
    return `/mascots/categories/category-${legacyDefault.art}.png?v=5`;
  }

  // 1. Exact preset id matching: e.g. "capy:watermelon"
  if (iconName?.startsWith("capy:")) {
    const found = CAPY_CATEGORY_STICKERS.find((s) => s.id === iconName);
    if (found) return found.src;
    const key = iconName.replace("capy:", "");
    return `/mascots/categories/capy-cat-${key}.png`;
  }

  // 2. Direct path
  if (iconName?.startsWith("/mascots/")) {
    return iconName;
  }

  // Dedicated generated artwork for the built-in expense and income categories.
  // Custom Capy stickers above still take precedence when a user picks one.
  const defaultCategoryArt: Record<string, string> = {
    bills: "bills",
    education: "education",
    entertainment: "entertainment",
    "food & drinks": "food-drinks",
    health: "health",
    "personal care": "personal-care",
    shopping: "shopping",
    transportation: "transportation",
    travel: "travel",
    salary: "salary",
    bonus: "bonus",
    business: "business",
    gift: "gift",
    freelance: "freelance",
  };
  if (normalizedCategory === "other") {
    const otherArt = iconName?.toLowerCase().includes("coins") ? "income-other" : "expense-other";
    return `/mascots/categories/category-${otherArt}.png?v=5`;
  }
  const categoryArt = normalizedCategory ? defaultCategoryArt[normalizedCategory] : undefined;
  if (categoryArt) return `/mascots/categories/category-${categoryArt}.png?v=5`;

  // 3. Smart semantic fallback by iconName & categoryName
  const cleanIcon = iconName?.toLowerCase() || "";
  const cleanCat = categoryName?.toLowerCase() || "";

  if (
    cleanIcon.includes("utensils") ||
    cleanCat.includes("food") ||
    cleanCat.includes("makan") ||
    cleanCat.includes("drink") ||
    cleanCat.includes("minum") ||
    cleanCat.includes("resto") ||
    cleanCat.includes("kuliner")
  ) {
    return "/mascots/categories/capy-cat-watermelon.png";
  }

  if (
    cleanIcon.includes("car") ||
    cleanCat.includes("transport") ||
    cleanCat.includes("bensin") ||
    cleanCat.includes("gojek") ||
    cleanCat.includes("grab") ||
    cleanCat.includes("parkir") ||
    cleanCat.includes("kendaraan")
  ) {
    return "/mascots/capy-avatar-car-clean.png";
  }

  if (
    cleanIcon.includes("shopping") ||
    cleanCat.includes("shop") ||
    cleanCat.includes("belanja") ||
    cleanCat.includes("mall") ||
    cleanCat.includes("baju") ||
    cleanCat.includes("fashion")
  ) {
    return "/mascots/categories/capy-cat-cool.png";
  }

  if (
    cleanIcon.includes("game") ||
    cleanIcon.includes("guitar") ||
    cleanCat.includes("entertain") ||
    cleanCat.includes("hiburan") ||
    cleanCat.includes("nonton") ||
    cleanCat.includes("bioskop") ||
    cleanCat.includes("hobi")
  ) {
    return "/mascots/categories/capy-cat-guitar.png";
  }

  if (
    cleanIcon.includes("receipt") ||
    cleanIcon.includes("bed") ||
    cleanCat.includes("bill") ||
    cleanCat.includes("tagihan") ||
    cleanCat.includes("listrik") ||
    cleanCat.includes("air") ||
    cleanCat.includes("wifi") ||
    cleanCat.includes("kos") ||
    cleanCat.includes("sewa")
  ) {
    return "/mascots/categories/capy-cat-bed.png";
  }

  if (
    cleanIcon.includes("heart") ||
    cleanIcon.includes("pulse") ||
    cleanIcon.includes("muscle") ||
    cleanCat.includes("health") ||
    cleanCat.includes("sehat") ||
    cleanCat.includes("obat") ||
    cleanCat.includes("dokter") ||
    cleanCat.includes("gym") ||
    cleanCat.includes("olahraga")
  ) {
    return "/mascots/categories/capy-cat-muscle.png";
  }

  if (
    cleanIcon.includes("sparkles") ||
    cleanIcon.includes("rapunzel") ||
    cleanCat.includes("personal") ||
    cleanCat.includes("care") ||
    cleanCat.includes("perawatan") ||
    cleanCat.includes("skincare") ||
    cleanCat.includes("salon") ||
    cleanCat.includes("makeup")
  ) {
    return "/mascots/categories/capy-cat-rapunzel.png";
  }

  if (
    cleanIcon.includes("graduation") ||
    cleanIcon.includes("painter") ||
    cleanCat.includes("educat") ||
    cleanCat.includes("didik") ||
    cleanCat.includes("kursus") ||
    cleanCat.includes("buku") ||
    cleanCat.includes("kuliah")
  ) {
    return "/mascots/categories/capy-cat-painter.png";
  }

  if (
    cleanIcon.includes("plane") ||
    cleanIcon.includes("scuba") ||
    cleanCat.includes("travel") ||
    cleanCat.includes("liburan") ||
    cleanCat.includes("wisata") ||
    cleanCat.includes("hotel") ||
    cleanCat.includes("tiket")
  ) {
    return "/mascots/categories/capy-cat-scuba.png";
  }

  if (
    cleanIcon.includes("briefcase") ||
    cleanIcon.includes("elvis") ||
    cleanCat.includes("salary") ||
    cleanCat.includes("gaji") ||
    cleanCat.includes("upah")
  ) {
    return "/mascots/categories/capy-cat-elvis.png";
  }

  if (
    cleanIcon.includes("trophy") ||
    cleanIcon.includes("party") ||
    cleanCat.includes("bonus") ||
    cleanCat.includes("insentif") ||
    cleanCat.includes("thr")
  ) {
    return "/mascots/categories/capy-cat-party.png";
  }

  if (
    cleanIcon.includes("store") ||
    cleanIcon.includes("superhero") ||
    cleanCat.includes("business") ||
    cleanCat.includes("bisnis") ||
    cleanCat.includes("usaha") ||
    cleanCat.includes("jualan")
  ) {
    return "/mascots/categories/capy-cat-superhero.png";
  }

  if (
    cleanIcon.includes("gift") ||
    cleanCat.includes("gift") ||
    cleanCat.includes("hadiah") ||
    cleanCat.includes("kado")
  ) {
    return "/mascots/categories/capy-cat-kisses.png";
  }

  if (
    cleanIcon.includes("laptop") ||
    cleanIcon.includes("headphones") ||
    cleanCat.includes("freelance") ||
    cleanCat.includes("proyek") ||
    cleanCat.includes("side")
  ) {
    return "/mascots/categories/capy-cat-headphones.png";
  }

  if (
    cleanIcon.includes("coins") ||
    cleanIcon.includes("more") ||
    cleanCat.includes("other") ||
    cleanCat.includes("lain")
  ) {
    return "/mascots/categories/capy-cat-cocoa.png";
  }

  return "/mascots/categories/capy-cat-cocoa.png";
}

interface CategoryIconProps {
  iconName?: string;
  categoryName?: string;
  color?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
  shape?: "square" | "circle";
}

export function CategoryIcon({
  iconName = "Wallet",
  categoryName,
  color = "#DFC5FE",
  size = "md",
  className,
  shape = "circle",
}: CategoryIconProps) {
  const capySrc = getCategoryCapySrc(iconName, categoryName);
  const IconComponent = ICON_MAP[iconName] || Wallet;
  const dreamCell = DREAM_ICON_SPRITE_CELLS[iconName];

  const containerSize =
    size === "sm"
      ? "w-8 h-8"
      : size === "lg"
      ? "w-13 h-13"
      : "w-11 h-11";

  const rounding =
    shape === "circle"
      ? "rounded-full"
      : size === "sm"
      ? "rounded-xl"
      : "rounded-2xl";

  const iconSize = size === "sm" ? 15 : size === "lg" ? 22 : 18;

  return (
    <div
      style={{ backgroundColor: color }}
      className={cn(
        "relative inline-flex items-center justify-center border-2 border-d2-dark text-d2-dark shrink-0 shadow-neo-sm overflow-hidden select-none",
        containerSize,
        rounding,
        className
      )}
    >
      {dreamCell ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src="/mascots/dream-categories-sprite.png"
          alt={categoryName || iconName}
          draggable={false}
          className="absolute max-w-none select-none"
          style={{
            width: "300%",
            height: "200%",
            left: `${dreamCell.column * -100}%`,
            top: `${dreamCell.row * -100}%`,
          }}
        />
      ) : capySrc ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={capySrc}
          alt={categoryName || iconName}
          draggable={false}
          className="w-full h-full scale-110 object-contain select-none transition-transform group-hover:scale-125"
        />
      ) : (
        <IconComponent size={iconSize} strokeWidth={2.4} />
      )}
    </div>
  );
}

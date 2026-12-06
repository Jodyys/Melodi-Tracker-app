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
  // Expense categories
  { id: "capy:watermelon", label: "Food & Drinks", src: "/mascots/categories/category-food-drinks.png?v=5" },
  { id: "capy:car", label: "Transportation", src: "/mascots/categories/category-transportation.png?v=5" },
  { id: "capy:cool", label: "Shopping", src: "/mascots/categories/category-shopping.png?v=5" },
  { id: "capy:guitar", label: "Entertainment", src: "/mascots/categories/category-entertainment.png?v=5" },
  { id: "capy:bed", label: "Bills", src: "/mascots/categories/category-bills.png?v=5" },
  { id: "capy:muscle", label: "Health", src: "/mascots/categories/category-health.png?v=5" },
  { id: "capy:rapunzel", label: "Personal Care", src: "/mascots/categories/category-personal-care.png?v=5" },
  { id: "capy:painter", label: "Education", src: "/mascots/categories/category-education.png?v=5" },
  { id: "capy:scuba", label: "Travel", src: "/mascots/categories/category-travel.png?v=5" },
  { id: "capy:other-expense", label: "Other Expense", src: "/mascots/categories/category-expense-other.png?v=5" },
  // Income categories
  { id: "capy:elvis", label: "Salary", src: "/mascots/categories/category-salary.png?v=5" },
  { id: "capy:party", label: "Bonus", src: "/mascots/categories/category-bonus.png?v=5" },
  { id: "capy:superhero", label: "Business", src: "/mascots/categories/category-business.png?v=5" },
  { id: "capy:kisses", label: "Gift", src: "/mascots/categories/category-gift.png?v=5" },
  { id: "capy:headphones", label: "Freelance", src: "/mascots/categories/category-freelance.png?v=5" },
  { id: "capy:other-income", label: "Other Income", src: "/mascots/categories/category-income-other.png?v=5" },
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
    return "/mascots/categories/category-food-drinks.png?v=5";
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
    return "/mascots/categories/category-transportation.png?v=5";
  }

  if (
    cleanIcon.includes("shopping") ||
    cleanCat.includes("shop") ||
    cleanCat.includes("belanja") ||
    cleanCat.includes("mall") ||
    cleanCat.includes("baju") ||
    cleanCat.includes("fashion")
  ) {
    return "/mascots/categories/category-shopping.png?v=5";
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
    return "/mascots/categories/category-entertainment.png?v=5";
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
    return "/mascots/categories/category-bills.png?v=5";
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
    return "/mascots/categories/category-health.png?v=5";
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
    return "/mascots/categories/category-personal-care.png?v=5";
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
    return "/mascots/categories/category-education.png?v=5";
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
    return "/mascots/categories/category-travel.png?v=5";
  }

  if (
    cleanIcon.includes("briefcase") ||
    cleanIcon.includes("elvis") ||
    cleanCat.includes("salary") ||
    cleanCat.includes("gaji") ||
    cleanCat.includes("upah")
  ) {
    return "/mascots/categories/category-salary.png?v=5";
  }

  if (
    cleanIcon.includes("trophy") ||
    cleanIcon.includes("party") ||
    cleanCat.includes("bonus") ||
    cleanCat.includes("insentif") ||
    cleanCat.includes("thr")
  ) {
    return "/mascots/categories/category-bonus.png?v=5";
  }

  if (
    cleanIcon.includes("store") ||
    cleanIcon.includes("superhero") ||
    cleanCat.includes("business") ||
    cleanCat.includes("bisnis") ||
    cleanCat.includes("usaha") ||
    cleanCat.includes("jualan")
  ) {
    return "/mascots/categories/category-business.png?v=5";
  }

  if (
    cleanIcon.includes("gift") ||
    cleanCat.includes("gift") ||
    cleanCat.includes("hadiah") ||
    cleanCat.includes("kado")
  ) {
    return "/mascots/categories/category-gift.png?v=5";
  }

  if (
    cleanIcon.includes("laptop") ||
    cleanIcon.includes("headphones") ||
    cleanCat.includes("freelance") ||
    cleanCat.includes("proyek") ||
    cleanCat.includes("side")
  ) {
    return "/mascots/categories/category-freelance.png?v=5";
  }

  if (cleanIcon.includes("coins")) {
    return "/mascots/categories/category-income-other.png?v=5";
  }

  if (
    cleanIcon.includes("more") ||
    cleanCat.includes("other") ||
    cleanCat.includes("lain")
  ) {
    return "/mascots/categories/category-expense-other.png?v=5";
  }

  return "/mascots/categories/category-expense-other.png?v=5";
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

import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Generates a cryptographically strong 8-character uppercase invitation code (e.g. "D2-8K4P9X").
 */
export function generateInviteCode(): string {
  const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  const bytes = new Uint8Array(6);
  if (typeof window !== "undefined" && window.crypto?.getRandomValues) {
    window.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  let suffix = "";
  for (let i = 0; i < bytes.length; i++) {
    suffix += alphabet[bytes[i] % alphabet.length];
  }
  return `D2-${suffix}`;
}

export const AVATAR_PALETTE = [
  { name: "Mint Green", hex: "#5CE18B" },
  { name: "Coral Pop", hex: "#F47A75" },
  { name: "Soft Lavender", hex: "#DFC5FE" },
  { name: "Butter Yellow", hex: "#E6F377" },
  { name: "Sunny Gold", hex: "#FFE46B" },
  { name: "Capybara Caramel", hex: "#E6B89C" },
] as const;

export const AVATAR_EMOJIS = [
  "🦫",
  "💖",
  "🍊",
  "✨",
  "🌸",
  "🍵",
  "🍓",
  "💸",
  "👑",
  "🐾",
] as const;

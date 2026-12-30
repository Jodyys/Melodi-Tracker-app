"use client";

import React, { useEffect, useState } from "react";
import { Delete, Fingerprint, Lock, ShieldAlert } from "lucide-react";
import { useDesignTheme } from "@/hooks/useDesignTheme";
import { cn } from "@/utils/cn";

export const PIN_HASH_KEY = "melodi_app_pin_hash_v1";
export const SESSION_UNLOCKED_KEY = "melodi_app_unlocked_v1";
const MAX_PIN_ATTEMPTS = 5;
const LOCKOUT_SECONDS = 30;

export async function hashPin(pin: string): Promise<string> {
  const data = new TextEncoder().encode(`melodi-pin-v1:${pin}`);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

interface AppLockOverlayProps {
  onSignOut: () => Promise<void>;
}

export function AppLockOverlay({ onSignOut }: AppLockOverlayProps) {
  const { isCreso } = useDesignTheme();
  const [isLocked, setIsLocked] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [hasBiometric, setHasBiometric] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [cooldownLeft, setCooldownLeft] = useState(0);

  useEffect(() => {
    if (cooldownLeft <= 0) return;
    const timer = setInterval(() => {
      setCooldownLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldownLeft]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const savedHash = localStorage.getItem(PIN_HASH_KEY);
    const unlocked = sessionStorage.getItem(SESSION_UNLOCKED_KEY) === "1";

    const w = window as Window & {
      MelodiAndroid?: { authenticateBiometric?: () => void };
      __melodiBiometricResult?: (success: boolean) => void;
    };

    const bioAvailable = Boolean(w.MelodiAndroid?.authenticateBiometric);
    setHasBiometric(bioAvailable);

    if (savedHash && !unlocked) {
      setIsLocked(true);
      w.__melodiBiometricResult = (success: boolean) => {
        if (success) {
          sessionStorage.setItem(SESSION_UNLOCKED_KEY, "1");
          setIsLocked(false);
          setPinInput("");
          setError(null);
          setFailedAttempts(0);
        }
      };
      if (bioAvailable) {
        try {
          w.MelodiAndroid?.authenticateBiometric?.();
        } catch {
          // User can fall back to PIN
        }
      }
    }

    return () => {
      if (w.__melodiBiometricResult) {
        delete w.__melodiBiometricResult;
      }
    };
  }, []);

  if (!isLocked) return null;

  const handleDigit = async (digit: string) => {
    if (cooldownLeft > 0 || pinInput.length >= 4) return;
    const next = pinInput + digit;
    setPinInput(next);
    setError(null);

    if (next.length === 4) {
      const savedHash = localStorage.getItem(PIN_HASH_KEY);
      const enteredHash = await hashPin(next);
      if (enteredHash === savedHash) {
        sessionStorage.setItem(SESSION_UNLOCKED_KEY, "1");
        setIsLocked(false);
        setPinInput("");
        setFailedAttempts(0);
      } else {
        const nextFails = failedAttempts + 1;
        setFailedAttempts(nextFails);
        if (nextFails >= MAX_PIN_ATTEMPTS) {
          setCooldownLeft(LOCKOUT_SECONDS);
          setFailedAttempts(0);
          setError(`Terlalu banyak salah. Tunggu ${LOCKOUT_SECONDS} detik.`);
        } else {
          setError(
            `PIN salah (${nextFails}/${MAX_PIN_ATTEMPTS}), coba lagi!`
          );
        }
        setTimeout(() => setPinInput(""), 320);
      }
    }
  };

  const handleTriggerBiometric = () => {
    const w = window as Window & {
      MelodiAndroid?: { authenticateBiometric?: () => void };
    };
    try {
      w.MelodiAndroid?.authenticateBiometric?.();
    } catch {
      setError("Sidik jari tidak tersedia, gunakan PIN.");
    }
  };

  const handleForgotPin = async () => {
    localStorage.removeItem(PIN_HASH_KEY);
    sessionStorage.removeItem(SESSION_UNLOCKED_KEY);
    setIsLocked(false);
    await onSignOut();
  };

  return (
    <div
      data-app-locked
      className={cn(
        "fixed inset-0 z-[100] flex flex-col items-center justify-between px-6 py-10 sm:py-14 select-none",
        isCreso ? "creso-pinstripe text-[#0B0B0D]" : "bg-d2-cream text-d2-dark"
      )}
    >
      {/* Top Brand & Lock Status */}
      <div className="flex flex-col items-center text-center space-y-3 mt-4">
        <div
          className={cn(
            "relative flex h-16 w-16 items-center justify-center rounded-3xl",
            isCreso
              ? "bg-[#0B0B0D] text-[#CDFF00] shadow-[0_10px_24px_rgba(11,11,13,0.18)]"
              : "border-2 border-d2-dark bg-d2-butter text-d2-dark shadow-neo-sm"
          )}
        >
          <Lock size={26} strokeWidth={2.4} />
          <span className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full bg-[#FF2B7A] border-2 border-white" />
        </div>

        <div>
          <h2 className="font-display text-2xl font-black tracking-tight">
            Melodi Terkunci
          </h2>
          <p className="mt-1 text-xs font-semibold text-[#6B7280]">
            {cooldownLeft > 0
              ? `Coba lagi dalam ${cooldownLeft} detik`
              : "Masukkan 4 digit PIN untuk membuka"}
          </p>
        </div>

        {/* 4 Sleek PIN Dots */}
        <div className="flex items-center justify-center gap-4 pt-3">
          {[0, 1, 2, 3].map((idx) => {
            const filled = pinInput.length > idx;
            return (
              <span
                key={idx}
                className={cn(
                  "h-3.5 w-3.5 rounded-full transition-all duration-150",
                  filled
                    ? isCreso
                      ? "bg-[#2219E3] scale-125 ring-4 ring-[#2219E3]/20"
                      : "bg-d2-coral scale-125 border-2 border-d2-dark"
                    : isCreso
                    ? "bg-[#E5E7EB] border border-[#0B0B0D]/20"
                    : "bg-white border-2 border-d2-dark"
                )}
              />
            );
          })}
        </div>

        {error && (
          <p className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-extrabold text-rose-600 border border-rose-200">
            <ShieldAlert size={13} />
            {error}
          </p>
        )}
      </div>

      {/* Smartphone Circular Numpad */}
      <div className="w-full max-w-[280px] space-y-6">
        <div className="grid grid-cols-3 gap-4 place-items-center">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
            <button
              key={d}
              type="button"
              disabled={cooldownLeft > 0}
              onClick={() => handleDigit(d)}
              className={cn(
                "flex h-16 w-16 items-center justify-center rounded-full font-display text-2xl font-black transition active:scale-90 disabled:opacity-40",
                isCreso
                  ? "bg-white border-[1.5px] border-[#0B0B0D]/15 text-[#0B0B0D] shadow-sm hover:border-[#0B0B0D] active:bg-[#CDFF00]"
                  : "bg-white border-2 border-d2-dark text-d2-dark shadow-neo-sm active:bg-d2-butter"
              )}
            >
              {d}
            </button>
          ))}

          {hasBiometric ? (
            <button
              type="button"
              onClick={handleTriggerBiometric}
              aria-label="Buka dengan Sidik Jari"
              className={cn(
                "flex h-16 w-16 items-center justify-center rounded-full transition active:scale-90",
                isCreso
                  ? "bg-[#CDFF00] border-[1.5px] border-[#0B0B0D] text-[#0B0B0D]"
                  : "bg-d2-mint border-2 border-d2-dark text-d2-dark shadow-neo-sm"
              )}
            >
              <Fingerprint size={26} />
            </button>
          ) : (
            <div className="h-16 w-16" />
          )}

          <button
            type="button"
            disabled={cooldownLeft > 0}
            onClick={() => handleDigit("0")}
            className={cn(
              "flex h-16 w-16 items-center justify-center rounded-full font-display text-2xl font-black transition active:scale-90 disabled:opacity-40",
              isCreso
                ? "bg-white border-[1.5px] border-[#0B0B0D]/15 text-[#0B0B0D] shadow-sm hover:border-[#0B0B0D] active:bg-[#CDFF00]"
                : "bg-white border-2 border-d2-dark text-d2-dark shadow-neo-sm active:bg-d2-butter"
            )}
          >
            0
          </button>

          <button
            type="button"
            onClick={() => setPinInput((prev) => prev.slice(0, -1))}
            aria-label="Hapus digit"
            className={cn(
              "flex h-16 w-16 items-center justify-center rounded-full transition active:scale-90",
              isCreso
                ? "bg-[#F3F4F6] text-[#0B0B0D] hover:bg-[#FFE6F0] hover:text-[#FF2B7A]"
                : "bg-d2-coral-light border-2 border-d2-dark text-d2-dark shadow-neo-sm"
            )}
          >
            <Delete size={22} />
          </button>
        </div>

        <div className="text-center">
          <button
            type="button"
            onClick={handleForgotPin}
            className="text-xs font-bold text-[#6B7280] hover:text-[#0B0B0D] underline underline-offset-4 transition"
          >
            Lupa PIN? Keluar &amp; Login Ulang
          </button>
        </div>
      </div>
    </div>
  );
}

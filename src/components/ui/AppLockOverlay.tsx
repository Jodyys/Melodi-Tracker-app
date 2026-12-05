"use client";

import React, { useEffect, useState } from "react";
import { Delete, Fingerprint, Lock } from "lucide-react";

export const PIN_HASH_KEY = "melodi_app_pin_hash_v1";
export const SESSION_UNLOCKED_KEY = "melodi_app_unlocked_v1";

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
  const [isLocked, setIsLocked] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [hasBiometric, setHasBiometric] = useState(false);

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
    if (pinInput.length >= 4) return;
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
      } else {
        setError("PIN salah, coba lagi!");
        setTimeout(() => setPinInput(""), 350);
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
    <div data-app-locked className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-d2-cream p-5 select-none">
      <div className="w-full max-w-xs rounded-3xl border-[2.5px] border-d2-dark bg-white p-6 shadow-neo-lg text-center space-y-5">
        <div className="flex flex-col items-center gap-2">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-d2-dark bg-d2-butter shadow-neo-sm">
            <Lock size={24} className="text-d2-dark" />
          </div>
          <h2 className="font-display text-lg font-black text-d2-dark">
            Couple Tracker Terkunci
          </h2>
          <p className="text-xs font-bold text-d2-muted">
            Masukkan 4 digit PIN untuk melanjutkan
          </p>
        </div>

        {/* 4 PIN Dots */}
        <div className="flex items-center justify-center gap-3.5 py-1">
          {[0, 1, 2, 3].map((idx) => (
            <span
              key={idx}
              className={`h-4 w-4 rounded-full border-2 border-d2-dark transition-all ${
                pinInput.length > idx
                  ? "bg-d2-coral scale-110"
                  : "bg-d2-cream"
              }`}
            />
          ))}
        </div>

        {error && (
          <p className="text-xs font-black text-[#D9383A]">{error}</p>
        )}

        {/* Keypad */}
        <div className="grid grid-cols-3 gap-2.5">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => handleDigit(d)}
              className="h-12 rounded-2xl border-2 border-d2-dark bg-d2-cream font-display text-lg font-black text-d2-dark shadow-neo-sm active:scale-95 transition-transform duration-75"
            >
              {d}
            </button>
          ))}

          {hasBiometric ? (
            <button
              type="button"
              onClick={handleTriggerBiometric}
              aria-label="Buka dengan Sidik Jari"
              className="h-12 flex items-center justify-center rounded-2xl border-2 border-d2-dark bg-d2-mint text-d2-dark shadow-neo-sm active:scale-95 transition-transform duration-75"
            >
              <Fingerprint size={22} />
            </button>
          ) : (
            <div />
          )}

          <button
            type="button"
            onClick={() => handleDigit("0")}
            className="h-12 rounded-2xl border-2 border-d2-dark bg-d2-cream font-display text-lg font-black text-d2-dark shadow-neo-sm active:scale-95 transition-transform duration-75"
          >
            0
          </button>

          <button
            type="button"
            onClick={() => setPinInput((prev) => prev.slice(0, -1))}
            aria-label="Hapus digit"
            className="h-12 flex items-center justify-center rounded-2xl border-2 border-d2-dark bg-d2-coral-light text-d2-dark shadow-neo-sm active:scale-95 transition-transform duration-75"
          >
            <Delete size={20} />
          </button>
        </div>

        <button
          type="button"
          onClick={handleForgotPin}
          className="text-[11px] font-extrabold text-d2-muted underline"
        >
          Lupa PIN? Keluar &amp; Login Ulang
        </button>
      </div>
    </div>
  );
}

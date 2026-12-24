"use client";

import React, { useEffect, useState } from "react";
import { Bell, KeyRound, Lock, ShieldCheck, Unlock } from "lucide-react";
import {
  hashPin,
  PIN_HASH_KEY,
  SESSION_UNLOCKED_KEY,
} from "@/components/ui/AppLockOverlay";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

const REMINDER_KEY = "melodi_daily_reminder_v1";

export function SecurityAndReminderCard() {
  const [hasPin, setHasPin] = useState(false);
  const [isSettingPin, setIsSettingPin] = useState(false);
  const [pinDraft, setPinDraft] = useState("");
  const [pinStatus, setPinStatus] = useState<string | null>(null);

  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderTime, setReminderTime] = useState("21:00");
  const [reminderStatus, setReminderStatus] = useState<string | null>(null);
  const [hasAndroidReminder, setHasAndroidReminder] = useState(false);

  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSavingPassword, setIsSavingPassword] = useState(false);
  const [passwordStatus, setPasswordStatus] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    setHasPin(Boolean(localStorage.getItem(PIN_HASH_KEY)));

    const w = window as Window & {
      MelodiAndroid?: {
        setDailyReminder?: (
          enabled: boolean,
          hour: number,
          minute: number
        ) => boolean;
      };
    };
    setHasAndroidReminder(Boolean(w.MelodiAndroid?.setDailyReminder));

    try {
      const saved = localStorage.getItem(REMINDER_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        setReminderEnabled(Boolean(parsed.enabled));
        if (typeof parsed.time === "string") setReminderTime(parsed.time);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleSavePin = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = pinDraft.replace(/\D/g, "");
    if (clean.length !== 4) {
      setPinStatus("PIN harus tepat 4 angka.");
      return;
    }
    const hashed = await hashPin(clean);
    localStorage.setItem(PIN_HASH_KEY, hashed);
    sessionStorage.setItem(SESSION_UNLOCKED_KEY, "1");
    setHasPin(true);
    setIsSettingPin(false);
    setPinDraft("");
    setPinStatus("Kunci PIN 4 digit aktif! (+ Sidik Jari otomatis di APK v1.8.0)");
  };

  const handleRemovePin = () => {
    localStorage.removeItem(PIN_HASH_KEY);
    sessionStorage.removeItem(SESSION_UNLOCKED_KEY);
    setHasPin(false);
    setIsSettingPin(false);
    setPinStatus("Kunci PIN dimatikan.");
  };

  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordStatus(null);
    if (newPassword.length < 6) {
      setPasswordStatus("Password minimal 6 karakter.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordStatus("Konfirmasi password tidak cocok.");
      return;
    }
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setPasswordStatus("Mode lokal tidak mendukung ganti password cloud.");
      return;
    }
    setIsSavingPassword(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) {
        setPasswordStatus(error.message || "Gagal mengganti password.");
        return;
      }
      setNewPassword("");
      setConfirmPassword("");
      setIsChangingPassword(false);
      setPasswordStatus("Password berhasil diperbarui!");
    } catch {
      setPasswordStatus("Gagal mengganti password. Coba lagi.");
    } finally {
      setIsSavingPassword(false);
    }
  };

  const applyReminder = (enabled: boolean, timeStr: string) => {
    setReminderEnabled(enabled);
    setReminderTime(timeStr);
    try {
      localStorage.setItem(
        REMINDER_KEY,
        JSON.stringify({ enabled, time: timeStr })
      );
    } catch {
      // Ignore storage errors
    }

    const [hStr, mStr] = timeStr.split(":");
    const hour = Math.min(23, Math.max(0, Number(hStr) || 21));
    const minute = Math.min(59, Math.max(0, Number(mStr) || 0));

    const w = window as Window & {
      MelodiAndroid?: {
        setDailyReminder?: (
          enabled: boolean,
          hour: number,
          minute: number
        ) => boolean;
      };
    };

    if (w.MelodiAndroid?.setDailyReminder) {
      w.MelodiAndroid.setDailyReminder(enabled, hour, minute);
      setReminderStatus(
        enabled
          ? `Pengingat harian aktif setiap jam ${timeStr} di HP!`
          : "Pengingat harian dimatikan."
      );
    } else {
      setReminderStatus(
        enabled
          ? `Tersimpan (${timeStr}). Update Couple Tracker v1.8.0 untuk notifikasi otomatis di HP.`
          : "Pengingat harian dimatikan."
      );
    }
  };

  return (
    <div className="space-y-3">
      {/* PIN & Biometric Lock */}
      <div className="rounded-2xl border-[2.5px] border-d2-dark bg-d2-butter-light p-3.5 shadow-neo-sm space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-d2-dark bg-white">
              {hasPin ? <Lock size={16} /> : <Unlock size={16} />}
            </span>
            <div className="min-w-0">
              <p className="font-display text-xs sm:text-sm font-black text-d2-dark">
                Kunci Aplikasi (PIN &amp; Sidik Jari)
              </p>
              <p className="text-[11px] font-bold text-d2-dark/80 leading-snug">
                {hasPin
                  ? "Aktif â€” minta PIN / sidik jari saat buka Couple Tracker"
                  : "Lindungi Couple Tracker dengan PIN 4 digit"}
              </p>
            </div>
          </div>

          <span
            className={`rounded-full border-2 border-d2-dark px-2.5 py-0.5 text-[10px] font-black shrink-0 ${
              hasPin ? "bg-d2-mint" : "bg-white"
            }`}
          >
            {hasPin ? "AKTIF" : "OFF"}
          </span>
        </div>

        {isSettingPin ? (
          <form onSubmit={handleSavePin} className="flex items-center gap-2">
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={pinDraft}
              onChange={(e) => setPinDraft(e.target.value.replace(/\D/g, "").slice(0, 4))}
              placeholder="4 digit PIN"
              className="w-32 rounded-xl border-2 border-d2-dark bg-white px-3 py-1.5 text-xs font-black tracking-widest text-d2-dark focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-xl border-2 border-d2-dark bg-d2-mint px-3 py-1.5 text-xs font-black text-d2-dark shadow-neo-sm"
            >
              Simpan
            </button>
            <button
              type="button"
              onClick={() => {
                setIsSettingPin(false);
                setPinDraft("");
              }}
              className="rounded-xl border-2 border-d2-dark bg-white px-2.5 py-1.5 text-xs font-black text-d2-dark"
            >
              Batal
            </button>
          </form>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsSettingPin(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border-2 border-d2-dark bg-white px-3 py-1.5 text-xs font-black text-d2-dark shadow-neo-sm active:scale-95 transition-transform duration-75"
            >
              <ShieldCheck size={14} />
              <span>{hasPin ? "Ganti PIN" : "Aktifkan PIN"}</span>
            </button>
            {hasPin && (
              <button
                type="button"
                onClick={handleRemovePin}
                className="rounded-xl border-2 border-d2-dark bg-d2-coral-light px-3 py-1.5 text-xs font-black text-d2-dark shadow-neo-sm active:scale-95 transition-transform duration-75"
              >
                Matikan Kunci
              </button>
            )}
          </div>
        )}

        {pinStatus && (
          <p className="text-[11px] font-extrabold text-d2-dark bg-white/80 rounded-xl border border-d2-dark/20 px-2.5 py-1.5">
            {pinStatus}
          </p>
        )}
      </div>

      {/* Change Account Password */}
      <div className="rounded-2xl border-[2.5px] border-d2-dark bg-d2-tosca-light p-3.5 shadow-neo-sm space-y-2.5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-d2-dark bg-white">
            <KeyRound size={16} />
          </span>
          <div className="min-w-0">
            <p className="font-display text-xs sm:text-sm font-black text-d2-dark">
              Password Akun
            </p>
            <p className="text-[11px] font-bold text-d2-dark/80 leading-snug">
              Ganti password login akun kamu kapan saja
            </p>
          </div>
        </div>

        {isChangingPassword ? (
          <form onSubmit={handleSavePassword} className="space-y-2">
            <input
              type="password"
              autoComplete="new-password"
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Password baru (min. 6 karakter)"
              className="w-full rounded-xl border-2 border-d2-dark bg-white px-3 py-1.5 text-xs font-bold text-d2-dark outline-none"
            />
            <input
              type="password"
              autoComplete="new-password"
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Ulangi password baru"
              className="w-full rounded-xl border-2 border-d2-dark bg-white px-3 py-1.5 text-xs font-bold text-d2-dark outline-none"
            />
            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={isSavingPassword}
                className="rounded-xl border-2 border-d2-dark bg-d2-tosca px-3 py-1.5 text-xs font-black text-d2-dark shadow-neo-sm active:scale-95 transition-transform duration-75 disabled:opacity-60"
              >
                {isSavingPassword ? "Menyimpan..." : "Simpan Password"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsChangingPassword(false);
                  setNewPassword("");
                  setConfirmPassword("");
                  setPasswordStatus(null);
                }}
                className="rounded-xl border-2 border-d2-dark bg-white px-2.5 py-1.5 text-xs font-black text-d2-dark"
              >
                Batal
              </button>
            </div>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => {
              setIsChangingPassword(true);
              setPasswordStatus(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border-2 border-d2-dark bg-white px-3 py-1.5 text-xs font-black text-d2-dark shadow-neo-sm active:scale-95 transition-transform duration-75"
          >
            <KeyRound size={14} />
            <span>Ganti Password</span>
          </button>
        )}

        {passwordStatus && (
          <p className="text-[11px] font-extrabold text-d2-dark bg-white/80 rounded-xl border border-d2-dark/20 px-2.5 py-1.5">
            {passwordStatus}
          </p>
        )}
      </div>

      {/* Daily Reminder Notification */}
      <div className="rounded-2xl border-[2.5px] border-d2-dark bg-d2-mint-light p-3.5 shadow-neo-sm space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-d2-dark bg-white">
              <Bell size={16} />
            </span>
            <div className="min-w-0">
              <p className="font-display text-xs sm:text-sm font-black text-d2-dark">
                Pengingat Catat Harian
              </p>
              <p className="text-[11px] font-bold text-d2-dark/80 leading-snug">
                {hasAndroidReminder
                  ? "Notifikasi otomatis di HP tiap malam"
                  : "Notifikasi otomatis via aplikasi Android Couple Tracker"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => applyReminder(!reminderEnabled, reminderTime)}
            className={`rounded-full border-2 border-d2-dark px-3 py-1 text-[11px] font-black shadow-neo-sm active:scale-95 transition-transform duration-75 shrink-0 ${
              reminderEnabled ? "bg-d2-mint text-d2-dark" : "bg-white text-d2-muted"
            }`}
          >
            {reminderEnabled ? "ON" : "OFF"}
          </button>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-black text-d2-dark">Jam pengingat:</span>
          <input
            type="time"
            value={reminderTime}
            onChange={(e) => applyReminder(reminderEnabled, e.target.value)}
            className="rounded-xl border-2 border-d2-dark bg-white px-2.5 py-1 text-xs font-black text-d2-dark"
          />
        </div>

        {reminderStatus && (
          <p className="text-[11px] font-extrabold text-d2-dark bg-white/80 rounded-xl border border-d2-dark/20 px-2.5 py-1.5">
            {reminderStatus}
          </p>
        )}
      </div>
    </div>
  );
}

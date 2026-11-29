"use client";

import React, { useEffect, useState } from "react";
import { format, parseISO } from "date-fns";
import {
  AlarmClock,
  Check,
  CheckCircle2,
  Lock,
  Plus,
  StickyNote,
  Trash2,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { CoralPageHeader, NeoCard } from "@/components/ui/NeoDesignSystem";

// shortcut: personal notes & alarms are stored per-device in localStorage so they stay 100% private and work offline.
const NOTES_KEY = "melodi_personal_notes_v1";

interface PersonalNote {
  id: string;
  alarmId: number;
  title: string;
  body: string;
  remindAt?: string; // YYYY-MM-DDTHH:mm
  done: boolean;
  createdAt: string;
}

type AndroidNotesBridge = {
  scheduleNoteReminder?: (
    alarmId: number,
    title: string,
    body: string,
    triggerAtMillis: number
  ) => boolean;
  cancelNoteReminder?: (alarmId: number) => void;
};

function getAndroidBridge(): AndroidNotesBridge | undefined {
  if (typeof window === "undefined") return undefined;
  return (window as Window & { MelodiAndroid?: AndroidNotesBridge })
    .MelodiAndroid;
}

export default function PersonalNotesPage() {
  const [notes, setNotes] = useState<PersonalNote[]>([]);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [remindAt, setRemindAt] = useState("");
  const [banner, setBanner] = useState<string | null>(null);
  const [hasAndroidAlarm, setHasAndroidAlarm] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    setHasAndroidAlarm(Boolean(getAndroidBridge()?.scheduleNoteReminder));
    try {
      const raw = localStorage.getItem(NOTES_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setNotes(parsed);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const persist = (next: PersonalNote[]) => {
    setNotes(next);
    try {
      localStorage.setItem(NOTES_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) return;

    const alarmId = Math.floor(Date.now() % 1_000_000_000);
    const note: PersonalNote = {
      id: `note-${Date.now()}`,
      alarmId,
      title: cleanTitle,
      body: body.trim(),
      remindAt: remindAt || undefined,
      done: false,
      createdAt: new Date().toISOString(),
    };

    const next = [note, ...notes];
    persist(next);

    if (note.remindAt) {
      const triggerMs = new Date(note.remindAt).getTime();
      const bridge = getAndroidBridge();
      if (!Number.isNaN(triggerMs) && triggerMs > Date.now()) {
        if (bridge?.scheduleNoteReminder) {
          bridge.scheduleNoteReminder(
            alarmId,
            note.title,
            note.body || "Pengingat janji dari Catatan Pribadi Melodi",
            triggerMs
          );
          setBanner(
            `Catatan & alarm notifikasi dijadwalkan untuk ${format(
              parseISO(note.remindAt),
              "dd MMM yyyy, HH:mm"
            )}!`
          );
        } else {
          setBanner(
            "Catatan tersimpan! Update ke Melodi.apk v1.9.0 agar alarm notifikasi berbunyi di HP."
          );
        }
      } else {
        setBanner("Catatan tersimpan (waktu alarm sudah lewat).");
      }
    } else {
      setBanner("Catatan pribadi berhasil disimpan!");
    }

    setTitle("");
    setBody("");
    setRemindAt("");
  };

  const handleToggleDone = (note: PersonalNote) => {
    const nextDone = !note.done;
    const bridge = getAndroidBridge();
    if (nextDone) {
      bridge?.cancelNoteReminder?.(note.alarmId);
    } else if (note.remindAt) {
      const triggerMs = new Date(note.remindAt).getTime();
      if (!Number.isNaN(triggerMs) && triggerMs > Date.now()) {
        bridge?.scheduleNoteReminder?.(
          note.alarmId,
          note.title,
          note.body || "Pengingat janji dari Catatan Pribadi Melodi",
          triggerMs
        );
      }
    }
    persist(notes.map((n) => (n.id === note.id ? { ...n, done: nextDone } : n)));
  };

  const handleDelete = (note: PersonalNote) => {
    getAndroidBridge()?.cancelNoteReminder?.(note.alarmId);
    persist(notes.filter((n) => n.id !== note.id));
  };

  return (
    <AppShell>
      <div className="space-y-5">
        <CoralPageHeader
          title="Catatan & Alarm Pribadi"
          subtitle="Simpan notes pribadi & set notifikasi pengingat janji (hanya di HP kamu)"
          backHref="/dashboard"
          backLabel="Kembali"
        />

        {banner && (
          <div className="flex items-center gap-2 rounded-2xl border-2 border-d2-dark bg-d2-mint p-3.5 text-xs sm:text-sm font-black text-d2-dark shadow-neo-sm">
            <CheckCircle2 size={16} className="shrink-0" />
            <span>{banner}</span>
          </div>
        )}

        {/* Create Note & Alarm Form */}
        <NeoCard className="p-4 sm:p-6 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-d2-dark bg-d2-butter shadow-neo-sm">
                <StickyNote size={17} />
              </span>
              <div>
                <h2 className="font-display text-base font-black text-d2-dark leading-tight">
                  Buat Notes / Pengingat Janji
                </h2>
                <p className="text-[11px] font-bold text-d2-muted inline-flex items-center gap-1">
                  <Lock size={10} />
                  <span>100% Pribadi — tidak terlihat oleh pasangan</span>
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleAddNote} className="space-y-3">
            <div>
              <label className="block text-[11px] font-black uppercase text-d2-muted mb-1">
                Judul Catatan / Janji
              </label>
              <input
                type="text"
                required
                placeholder="Contoh: Janji dokter gigi / Bayar cicilan / Meeting"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-2xl border-2 border-d2-dark bg-white px-3.5 py-2.5 text-sm font-extrabold text-d2-dark focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-black uppercase text-d2-muted mb-1">
                Detail Catatan (Opsional)
              </label>
              <textarea
                rows={2}
                placeholder="Tulis detail tempat, bawa apa, atau catatan lain..."
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="w-full rounded-2xl border-2 border-d2-dark bg-white px-3.5 py-2 text-xs sm:text-sm font-bold text-d2-dark focus:outline-none resize-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-black uppercase text-d2-muted mb-1">
                Set Alarm Notifikasi (Opsional)
              </label>
              <div className="flex items-center gap-2 rounded-2xl border-2 border-d2-dark bg-d2-cream px-3 py-2">
                <AlarmClock size={16} className="text-d2-coral shrink-0" />
                <input
                  type="datetime-local"
                  value={remindAt}
                  onChange={(e) => setRemindAt(e.target.value)}
                  className="w-full bg-transparent text-xs sm:text-sm font-black text-d2-dark focus:outline-none"
                />
              </div>
              {!hasAndroidAlarm && (
                <p className="mt-1 text-[10.5px] font-bold text-d2-muted">
                  Notifikasi alarm HP aktif otomatis di Melodi.apk v1.9.0.
                </p>
              )}
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-2xl border-2 border-d2-dark bg-d2-dark py-3 px-4 font-display text-xs sm:text-sm font-black text-white shadow-neo-sm active:scale-95 transition-transform duration-75"
            >
              <Plus size={16} strokeWidth={2.8} />
              <span>Simpan Catatan &amp; Alarm</span>
            </button>
          </form>
        </NeoCard>

        {/* Notes List */}
        <NeoCard className="p-4 sm:p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm sm:text-base font-black text-d2-dark">
              Daftar Catatan ({notes.length})
            </h3>
          </div>

          {notes.length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-d2-dark/25 bg-d2-cream p-6 text-center">
              <p className="text-xs font-black text-d2-dark">
                Belum ada catatan pribadi
              </p>
              <p className="mt-1 text-[11px] font-bold text-d2-muted">
                Tulis catatan atau jadwal janji di atas biar diingatkan otomatis
                lewat notifikasi HP!
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {notes.map((note) => {
                const formattedAlarm = note.remindAt
                  ? (() => {
                      try {
                        return format(
                          parseISO(note.remindAt),
                          "dd MMM yyyy • HH:mm"
                        );
                      } catch {
                        return note.remindAt;
                      }
                    })()
                  : null;

                return (
                  <div
                    key={note.id}
                    className={`rounded-2xl border-2 border-d2-dark p-3.5 shadow-neo-sm flex items-start justify-between gap-2.5 transition ${
                      note.done ? "bg-d2-cream/60 opacity-70" : "bg-white"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleToggleDone(note)}
                      aria-label="Tandai selesai"
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2 border-d2-dark ${
                        note.done ? "bg-d2-mint" : "bg-d2-cream"
                      }`}
                    >
                      {note.done && <Check size={13} strokeWidth={3} />}
                    </button>

                    <div className="min-w-0 flex-1 space-y-1">
                      <p
                        className={`font-display text-sm font-black text-d2-dark leading-snug ${
                          note.done ? "line-through" : ""
                        }`}
                      >
                        {note.title}
                      </p>
                      {note.body && (
                        <p className="text-xs font-semibold text-d2-muted whitespace-pre-wrap">
                          {note.body}
                        </p>
                      )}
                      {formattedAlarm && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-d2-dark bg-d2-butter px-2 py-0.5 text-[10px] font-black text-d2-dark">
                          <AlarmClock size={11} />
                          <span>{formattedAlarm}</span>
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDelete(note)}
                      aria-label="Hapus catatan"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border-2 border-d2-dark bg-d2-coral-light text-d2-dark active:scale-95 transition-transform duration-75"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </NeoCard>
      </div>
    </AppShell>
  );
}

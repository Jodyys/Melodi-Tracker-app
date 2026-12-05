"use client";

import React, { useEffect, useState } from "react";
import { format, parseISO } from "date-fns";
import {
  AlarmClock,
  Check,
  CheckCircle2,
  Lock,
  Plus,
  Pencil,
  StickyNote,
  Trash2,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { CoralPageHeader, NeoCard } from "@/components/ui/NeoDesignSystem";

// shortcut: personal notes & alarms are stored per-device in localStorage so they stay 100% private and work offline.
import { NOTES_KEY, noteAlarmTime, type PersonalNote } from "@/components/notes/NoteAlarmPopup";

type AndroidNotesBridge = {
  scheduleNoteReminder?: (
    alarmId: number,
    title: string,
    body: string,
    triggerAtMillis: number
  ) => boolean;
  scheduleDailyNoteReminder?: AndroidNotesBridge["scheduleNoteReminder"];
  cancelNoteReminder?: (alarmId: number) => void;
};

function getAndroidBridge(): AndroidNotesBridge | undefined {
  if (typeof window === "undefined") return undefined;
  return (window as Window & { MelodiAndroid?: AndroidNotesBridge })
    .MelodiAndroid;
}

function scheduleNativeAlarm(note: PersonalNote) {
  const bridge = getAndroidBridge();
  const schedule = note.repeatDaily ? bridge?.scheduleDailyNoteReminder : bridge?.scheduleNoteReminder;
  return schedule?.(note.alarmId, note.title, note.body || "Alarm Notes Melodi", noteAlarmTime(note, true)) ?? false;
}

function defaultAlarm() {
  return format(Date.now() + 60 * 60 * 1000, "yyyy-MM-dd'T'HH:mm");
}

export default function PersonalNotesPage() {
  const [notes, setNotes] = useState<PersonalNote[]>([]);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [remindAt, setRemindAt] = useState("");
  const [alarmEnabled, setAlarmEnabled] = useState(false);
  const [repeatDaily, setRepeatDaily] = useState(false);
  const [editing, setEditing] = useState<PersonalNote | null>(null);
  const [banner, setBanner] = useState<string | null>(null);
  const [hasAndroidAlarm, setHasAndroidAlarm] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    setRemindAt(defaultAlarm());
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

  const resetForm = () => {
    setEditing(null);
    setTitle("");
    setBody("");
    setAlarmEnabled(false);
    setRepeatDaily(false);
    setRemindAt(defaultAlarm());
  };

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) return;

    const triggerMs = new Date(remindAt).getTime();
    if (alarmEnabled && !(triggerMs > Date.now()) && remindAt !== editing?.remindAt) {
      setBanner("Pilih tanggal dan jam alarm yang masih akan datang.");
      return;
    }

    const note: PersonalNote = {
      id: editing?.id ?? (crypto.randomUUID?.() ?? `note-${Date.now()}`),
      alarmId: editing?.alarmId ?? Math.floor(Date.now() % 1_000_000_000),
      title: cleanTitle,
      body: body.trim(),
      remindAt: alarmEnabled ? remindAt : undefined,
      repeatDaily: alarmEnabled && repeatDaily,
      done: notes.find(item => item.id === editing?.id)?.done ?? false,
      createdAt: editing?.createdAt ?? new Date().toISOString(),
    };
    persist(editing ? notes.map(item => item.id === note.id ? note : item) : [note, ...notes]);

    const bridge = getAndroidBridge();
    if (editing) bridge?.cancelNoteReminder?.(note.alarmId);
    const scheduled = !note.done && note.remindAt && noteAlarmTime(note, true) > Date.now();
    const nativeScheduled = scheduled && scheduleNativeAlarm(note);
    setBanner(scheduled
      ? nativeScheduled ? "Notes disimpan dan alarm HP dijadwalkan." : "Notes disimpan. Pop-up muncul saat Couple Tracker terbuka."
      : "Notes disimpan.");
    resetForm();
  };

  const handleEdit = (note: PersonalNote) => {
    setEditing(note);
    setTitle(note.title);
    setBody(note.body);
    setAlarmEnabled(Boolean(note.remindAt));
    setRepeatDaily(Boolean(note.repeatDaily));
    setRemindAt(note.remindAt || defaultAlarm());
    document.getElementById("note-title")?.focus();
  };

  const handleToggleDone = (note: PersonalNote) => {
    const nextDone = !note.done;
    const bridge = getAndroidBridge();
    if (nextDone) {
      bridge?.cancelNoteReminder?.(note.alarmId);
    } else if (note.remindAt && noteAlarmTime(note, true) > Date.now()) {
      scheduleNativeAlarm(note);
    }
    persist(notes.map((n) => (n.id === note.id ? { ...n, done: nextDone } : n)));
  };

  const handleDelete = (note: PersonalNote) => {
    getAndroidBridge()?.cancelNoteReminder?.(note.alarmId);
    persist(notes.filter((n) => n.id !== note.id));
    if (editing?.id === note.id) resetForm();
  };

  return (
    <AppShell>
      <div className="space-y-5">
        <CoralPageHeader
          title="Notes"
          subtitle="Simpan catatan pribadi dan jadwalkan alarm."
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
                  {editing ? "Edit Notes" : "Buat Notes"}
                </h2>
                <p className="text-[11px] font-bold text-d2-muted inline-flex items-center gap-1">
                  <Lock size={10} />
                  <span>100% Pribadi — tidak terlihat oleh pasangan</span>
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSaveNote} className="space-y-3">
            <div>
              <label className="block text-[11px] font-black uppercase text-d2-muted mb-1">
                Judul
              </label>
              <input
                type="text"
                required
                id="note-title"
                placeholder="Contoh: Bayar cicilan"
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
              <label className="mb-2 flex items-center gap-2 text-sm font-bold">
                <input type="checkbox" checked={alarmEnabled} onChange={e => setAlarmEnabled(e.target.checked)} />
                Aktifkan alarm
              </label>
              <div className="flex items-center gap-2 rounded-2xl border-2 border-d2-dark bg-d2-cream px-3 py-2">
                <AlarmClock size={16} className="text-d2-coral shrink-0" />
                <input
                  type="datetime-local"
                  aria-label="Tanggal dan jam alarm"
                  required={alarmEnabled}
                  value={remindAt}
                  onChange={(e) => { setRemindAt(e.target.value); setAlarmEnabled(true); }}
                  className="w-full bg-transparent text-xs sm:text-sm font-black text-d2-dark focus:outline-none"
                />
              </div>
              {alarmEnabled && (
                <label className="mt-2 flex min-h-11 items-center gap-2 text-sm font-bold">
                  <input type="checkbox" checked={repeatDaily} onChange={e => setRepeatDaily(e.target.checked)} />
                  Ulangi setiap hari
                </label>
              )}
              {!hasAndroidAlarm && (
                <p className="mt-1 text-[10.5px] font-bold text-d2-muted">
                  Pop-up muncul saat Couple Tracker terbuka.
                </p>
              )}
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-2xl border-2 border-d2-dark bg-d2-dark py-3 px-4 font-display text-xs sm:text-sm font-black text-white shadow-neo-sm active:scale-95 transition-transform duration-75"
            >
              <Plus size={16} strokeWidth={2.8} />
              <span>{editing ? "Simpan Perubahan" : "Simpan Notes"}</span>
            </button>
            {editing && <button type="button" onClick={resetForm} className="min-h-11 w-full text-sm font-bold">Batal edit</button>}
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
                Buat notes pertama kamu.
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
                          <span>{formattedAlarm}{note.repeatDaily && " ? Setiap hari"}</span>
                        </span>
                      )}
                    </div>

                    <button type="button" onClick={() => handleEdit(note)} aria-label="Edit notes"
                      className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border-2 border-d2-dark">
                      <Pencil size={14} />
                    </button>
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

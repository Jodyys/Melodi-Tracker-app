"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { format, parseISO } from "date-fns";
import {
  AlarmClock,
  Check,
  CheckCircle2,
  Cloud,
  CloudOff,
  Lock,
  Plus,
  StickyNote,
  Trash2,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { CoralPageHeader, NeoCard } from "@/components/ui/NeoDesignSystem";
import { useCoupleWorkspace } from "@/hooks/useCoupleWorkspace";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

// Notes are cached in localStorage (works offline) and synced to the private,
// owner-only Supabase table `personal_notes` (migration 005) so they survive
// app reinstall / new phone.
const NOTES_KEY = "melodi_personal_notes_v1";

interface PersonalNote {
  id: string; // client_id
  alarmId: number;
  title: string;
  body: string;
  remindAt?: string; // local time, YYYY-MM-DDTHH:mm
  done: boolean;
  createdAt: string;
  synced?: boolean;
}

interface NoteRow {
  client_id: string;
  alarm_id: number;
  title: string;
  body: string;
  remind_at: string | null;
  done: boolean;
  created_at: string;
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

const FALLBACK_BODY = "Pengingat janji dari Catatan Pribadi Melodi";

function rowToNote(row: NoteRow): PersonalNote {
  return {
    id: row.client_id,
    alarmId: row.alarm_id,
    title: row.title,
    body: row.body || "",
    remindAt: row.remind_at
      ? format(new Date(row.remind_at), "yyyy-MM-dd'T'HH:mm")
      : undefined,
    done: row.done,
    createdAt: row.created_at,
    synced: true,
  };
}

function noteToRow(note: PersonalNote, userId: string) {
  return {
    user_id: userId,
    client_id: note.id,
    alarm_id: note.alarmId,
    title: note.title,
    body: note.body,
    remind_at: note.remindAt ? new Date(note.remindAt).toISOString() : null,
    done: note.done,
    created_at: note.createdAt,
    updated_at: new Date().toISOString(),
  };
}

function armAlarm(note: PersonalNote) {
  if (note.done || !note.remindAt) return;
  const triggerMs = new Date(note.remindAt).getTime();
  if (Number.isNaN(triggerMs) || triggerMs <= Date.now()) return;
  getAndroidBridge()?.scheduleNoteReminder?.(
    note.alarmId,
    note.title,
    note.body || FALLBACK_BODY,
    triggerMs
  );
}

function readLocalNotes(): PersonalNote[] {
  try {
    const raw = localStorage.getItem(NOTES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Ignore storage errors
  }
  return [];
}

export default function PersonalNotesPage() {
  const { profile } = useCoupleWorkspace();
  const userId = profile?.id;

  const [notes, setNotes] = useState<PersonalNote[]>([]);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [remindAt, setRemindAt] = useState("");
  const [banner, setBanner] = useState<string | null>(null);
  const [hasAndroidAlarm, setHasAndroidAlarm] = useState(false);
  const [syncState, setSyncState] = useState<
    "local" | "syncing" | "synced" | "error"
  >("local");
  const notesRef = useRef<PersonalNote[]>([]);

  const persist = useCallback((next: PersonalNote[]) => {
    notesRef.current = next;
    setNotes(next);
    try {
      localStorage.setItem(NOTES_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Load local cache first so the page is instant & works offline.
  useEffect(() => {
    if (typeof window === "undefined") return;
    setHasAndroidAlarm(Boolean(getAndroidBridge()?.scheduleNoteReminder));
    const local = readLocalNotes();
    notesRef.current = local;
    setNotes(local);
    local.forEach(armAlarm);
  }, []);

  // Pull from server, push never-synced notes, then re-arm alarms (new phone / reinstall).
  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase || !userId) return;
    let cancelled = false;

    (async () => {
      setSyncState("syncing");
      const { data, error } = await supabase
        .from("personal_notes")
        .select(
          "client_id, alarm_id, title, body, remind_at, done, created_at"
        )
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      if (cancelled) return;
      if (error) {
        setSyncState("error");
        return;
      }

      const remote = ((data || []) as NoteRow[]).map(rowToNote);
      const remoteIds = new Set(remote.map((n) => n.id));
      // Unsynced local notes were created offline / before sync existed: upload them.
      // Synced local notes missing on the server were deleted elsewhere: drop them.
      const pending = notesRef.current.filter(
        (n) => !n.synced && !remoteIds.has(n.id)
      );

      if (pending.length > 0) {
        const { error: upErr } = await supabase
          .from("personal_notes")
          .upsert(
            pending.map((n) => noteToRow(n, userId)),
            { onConflict: "user_id,client_id" }
          );
        if (cancelled) return;
        if (upErr) {
          setSyncState("error");
          return;
        }
      }

      const merged = [
        ...pending.map((n) => ({ ...n, synced: true })),
        ...remote,
      ].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

      persist(merged);
      merged.forEach(armAlarm);
      setSyncState("synced");
    })();

    return () => {
      cancelled = true;
    };
  }, [userId, persist]);

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) return;

    const note: PersonalNote = {
      id: `note-${Date.now()}`,
      alarmId: Math.floor(Date.now() % 1_000_000_000),
      title: cleanTitle,
      body: body.trim(),
      remindAt: remindAt || undefined,
      done: false,
      createdAt: new Date().toISOString(),
      synced: false,
    };

    persist([note, ...notesRef.current]);
    setTitle("");
    setBody("");
    setRemindAt("");
    armAlarm(note);

    let msg = "Catatan pribadi berhasil disimpan!";
    if (note.remindAt) {
      const triggerMs = new Date(note.remindAt).getTime();
      if (Number.isNaN(triggerMs) || triggerMs <= Date.now()) {
        msg = "Catatan tersimpan (waktu alarm sudah lewat).";
      } else if (getAndroidBridge()?.scheduleNoteReminder) {
        msg = `Catatan & alarm dijadwalkan ${format(
          parseISO(note.remindAt),
          "dd MMM yyyy, HH:mm"
        )}!`;
      } else {
        msg =
          "Catatan tersimpan! Update ke Melodi.apk terbaru agar alarm berbunyi di HP.";
      }
    }

    const supabase = getSupabaseBrowserClient();
    if (supabase && userId) {
      const { error } = await supabase
        .from("personal_notes")
        .upsert(noteToRow(note, userId), { onConflict: "user_id,client_id" });
      if (error) {
        setSyncState("error");
        msg += " (Belum tersinkron ke akun, akan dicoba lagi saat halaman dibuka.)";
      } else {
        setSyncState("synced");
        persist(
          notesRef.current.map((n) =>
            n.id === note.id ? { ...n, synced: true } : n
          )
        );
      }
    }
    setBanner(msg);
  };

  const handleToggleDone = async (note: PersonalNote) => {
    const nextDone = !note.done;
    const supabase = getSupabaseBrowserClient();
    if (supabase && userId && note.synced) {
      const { error } = await supabase
        .from("personal_notes")
        .update({ done: nextDone, updated_at: new Date().toISOString() })
        .eq("user_id", userId)
        .eq("client_id", note.id);
      if (error) {
        setSyncState("error");
        setBanner("Gagal menyimpan perubahan ke akun. Cek koneksi internet.");
        return;
      }
    }

    const updated = { ...note, done: nextDone };
    if (nextDone) {
      getAndroidBridge()?.cancelNoteReminder?.(note.alarmId);
    } else {
      armAlarm(updated);
    }
    persist(notesRef.current.map((n) => (n.id === note.id ? updated : n)));
  };

  const handleDelete = async (note: PersonalNote) => {
    const supabase = getSupabaseBrowserClient();
    if (supabase && userId && note.synced) {
      const { error } = await supabase
        .from("personal_notes")
        .delete()
        .eq("user_id", userId)
        .eq("client_id", note.id);
      if (error) {
        setSyncState("error");
        setBanner("Gagal menghapus di akun. Cek koneksi internet.");
        return;
      }
    }
    getAndroidBridge()?.cancelNoteReminder?.(note.alarmId);
    persist(notesRef.current.filter((n) => n.id !== note.id));
  };

  const syncLabel =
    syncState === "synced"
      ? "Tersimpan aman di akun Melodi kamu"
      : syncState === "syncing"
      ? "Menyinkronkan ke akun..."
      : syncState === "error"
      ? "Belum tersinkron ke akun (offline / tabel belum dibuat)"
      : "Tersimpan di HP ini saja";

  return (
    <AppShell>
      <div className="space-y-5">
        <CoralPageHeader
          title="Catatan & Alarm Pribadi"
          subtitle="Simpan notes pribadi & set notifikasi pengingat janji (hanya untuk akun kamu)"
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
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-d2-dark bg-d2-butter shadow-neo-sm">
              <StickyNote size={17} />
            </span>
            <div className="min-w-0">
              <h2 className="font-display text-base font-black text-d2-dark leading-tight">
                Buat Notes / Pengingat Janji
              </h2>
              <p className="text-[11px] font-bold text-d2-muted inline-flex items-center gap-1">
                <Lock size={10} />
                <span>100% Pribadi — pasangan tidak bisa melihat</span>
              </p>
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
                maxLength={200}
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
                maxLength={5000}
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
                  Alarm notifikasi HP aktif otomatis di Melodi.apk terbaru.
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
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-sm sm:text-base font-black text-d2-dark">
              Daftar Catatan ({notes.length})
            </h3>
            <span
              className={`inline-flex items-center gap-1 rounded-full border-2 border-d2-dark px-2 py-0.5 text-[10px] font-black ${
                syncState === "synced"
                  ? "bg-d2-mint"
                  : syncState === "error"
                  ? "bg-d2-coral-light"
                  : "bg-d2-cream"
              }`}
            >
              {syncState === "error" || syncState === "local" ? (
                <CloudOff size={11} />
              ) : (
                <Cloud size={11} />
              )}
              <span className="truncate max-w-[190px]">{syncLabel}</span>
            </span>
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

"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { format, parseISO } from "date-fns";
import {
  AlarmClock,
  ArrowLeft,
  Check,
  CheckCircle2,
  Cloud,
  CloudOff,
  Lock,
  PiggyBank,
  Plus,
  Search,
  StickyNote,
  Trash2,
  X,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { useCoupleWorkspace } from "@/hooks/useCoupleWorkspace";
import { useDesignTheme } from "@/hooks/useDesignTheme";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { cn } from "@/utils/cn";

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

const CARD_ACCENTS = [
  "border-t-[#CDFF00]",
  "border-t-[#A97BFF]",
  "border-t-[#FF2B7A]",
  "border-t-[#2219E3]",
];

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
  const { isCreso } = useDesignTheme();
  const userId = profile?.id;

  const [notes, setNotes] = useState<PersonalNote[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterTab, setFilterTab] = useState<"all" | "active" | "alarm" | "done">("all");
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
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

  useEffect(() => {
    if (typeof window === "undefined") return;
    setHasAndroidAlarm(Boolean(getAndroidBridge()?.scheduleNoteReminder));
    const local = readLocalNotes();
    notesRef.current = local;
    setNotes(local);
    local.forEach(armAlarm);
  }, []);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase || !userId) return;
    let cancelled = false;

    void (async () => {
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

  const openNewEditor = () => {
    setEditingNoteId(null);
    setTitle("");
    setBody("");
    setRemindAt("");
    setIsEditorOpen(true);
  };

  const openEditEditor = (note: PersonalNote) => {
    setEditingNoteId(note.id);
    setTitle(note.title);
    setBody(note.body);
    setRemindAt(note.remindAt || "");
    setIsEditorOpen(true);
  };

  const handleSaveNote = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) return;

    const existing = editingNoteId
      ? notesRef.current.find((n) => n.id === editingNoteId)
      : null;

    const note: PersonalNote = existing
      ? {
          ...existing,
          title: cleanTitle,
          body: body.trim(),
          remindAt: remindAt || undefined,
          synced: false,
        }
      : {
          id: `note-${Date.now()}`,
          alarmId: Math.floor(Date.now() % 1_000_000_000),
          title: cleanTitle,
          body: body.trim(),
          remindAt: remindAt || undefined,
          done: false,
          createdAt: new Date().toISOString(),
          synced: false,
        };

    const nextList = existing
      ? notesRef.current.map((n) => (n.id === note.id ? note : n))
      : [note, ...notesRef.current];

    persist(nextList);
    setIsEditorOpen(false);
    setEditingNoteId(null);
    setTitle("");
    setBody("");
    setRemindAt("");
    armAlarm(note);

    let msg = existing
      ? "Catatan berhasil diperbarui!"
      : "Catatan pribadi berhasil disimpan!";
    if (note.remindAt) {
      const triggerMs = new Date(note.remindAt).getTime();
      if (Number.isNaN(triggerMs) || triggerMs <= Date.now()) {
        msg = "Catatan tersimpan (waktu alarm sudah lewat).";
      } else if (getAndroidBridge()?.scheduleNoteReminder) {
        msg = `Catatan & alarm dijadwalkan ${format(
          parseISO(note.remindAt),
          "dd MMM yyyy, HH:mm"
        )}!`;
      }
    }

    const supabase = getSupabaseBrowserClient();
    if (supabase && userId) {
      const { error } = await supabase
        .from("personal_notes")
        .upsert(noteToRow(note, userId), { onConflict: "user_id,client_id" });
      if (error) {
        setSyncState("error");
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
    if (editingNoteId === note.id) {
      setIsEditorOpen(false);
      setEditingNoteId(null);
    }
  };

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return notes.filter((n) => {
      if (filterTab === "active" && n.done) return false;
      if (filterTab === "done" && !n.done) return false;
      if (filterTab === "alarm" && !n.remindAt) return false;
      if (!q) return true;
      return (
        n.title.toLowerCase().includes(q) || n.body.toLowerCase().includes(q)
      );
    });
  }, [notes, searchQuery, filterTab]);

  return (
    <AppShell>
      <div className="space-y-4 pb-20">
        {/* Smartphone Notes Top Header + Quick Switch to Savings */}
        <div className="flex items-center justify-between gap-2 pt-1">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display text-2xl sm:text-3xl font-black tracking-tight">
                Catatan
              </h1>
              <span
                className={cn(
                  "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold",
                  isCreso
                    ? "bg-[#CDFF00] text-[#0B0B0D] border border-[#0B0B0D]"
                    : "bg-d2-butter text-d2-dark border border-d2-dark"
                )}
              >
                <Lock size={10} />
                Pribadi
              </span>
            </div>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs font-semibold text-d2-muted">
              {syncState === "error" ? (
                <CloudOff size={12} className="text-rose-500" />
              ) : (
                <Cloud size={12} className="text-emerald-600" />
              )}
              <span>
                {notes.length} catatan •{" "}
                {syncState === "synced"
                  ? "Tersinkron"
                  : syncState === "syncing"
                  ? "Menyinkronkan..."
                  : "Lokal"}
              </span>
            </p>
          </div>

          <Link
            href="/savings"
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-black transition active:scale-95",
              isCreso
                ? "border-[1.5px] border-[#0B0B0D]/15 bg-white text-[#0B0B0D] hover:bg-[#F5F6F8]"
                : "border-2 border-d2-dark bg-white text-d2-dark shadow-neo-sm hover:bg-d2-cream"
            )}
          >
            <PiggyBank size={14} />
            <span>Tabungan</span>
          </Link>
        </div>

        {/* Native Phone Search Bar */}
        <div
          className={cn(
            "flex items-center gap-2.5 rounded-full px-4 py-2.5 transition",
            isCreso
              ? "border-[1.5px] border-[#0B0B0D]/15 bg-[#F5F6F8] focus-within:border-[#0B0B0D] focus-within:bg-white"
              : "border-2 border-d2-dark bg-white shadow-neo-sm"
          )}
        >
          <Search size={16} className="text-d2-muted shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari catatan atau pengingat..."
            className="w-full bg-transparent text-sm font-semibold focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="text-d2-muted hover:text-d2-dark"
            >
              <X size={15} />
            </button>
          )}
        </div>

        {/* Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {[
            { id: "all" as const, label: "Semua" },
            { id: "active" as const, label: "Aktif" },
            { id: "alarm" as const, label: "Ada Alarm" },
            { id: "done" as const, label: "Selesai" },
          ].map((tab) => {
            const active = filterTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterTab(tab.id)}
                className={cn(
                  "shrink-0 rounded-full px-3.5 py-1.5 text-xs font-extrabold transition",
                  isCreso
                    ? active
                      ? "bg-[#0B0B0D] text-[#CDFF00]"
                      : "bg-white border border-[#0B0B0D]/15 text-[#4B5563] hover:text-[#0B0B0D]"
                    : active
                    ? "bg-d2-dark text-white border-2 border-d2-dark"
                    : "bg-white text-d2-dark border-2 border-d2-dark/20"
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {banner && (
          <div className="flex items-center justify-between gap-2 rounded-2xl border-[1.5px] border-d2-dark bg-d2-mint px-3.5 py-2.5 text-xs font-extrabold text-d2-dark">
            <span className="flex items-center gap-2">
              <CheckCircle2 size={15} className="shrink-0" />
              {banner}
            </span>
            <button
              type="button"
              onClick={() => setBanner(null)}
              aria-label="Tutup"
            >
              <X size={14} />
            </button>
          </div>
        )}

        {/* 2-Column Smartphone Notes Grid */}
        {filteredNotes.length === 0 ? (
          <div
            className={cn(
              "rounded-3xl p-8 text-center space-y-3",
              isCreso
                ? "border-[1.5px] border-dashed border-[#0B0B0D]/20 bg-white"
                : "border-2 border-dashed border-d2-dark/30 bg-white"
            )}
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#CDFF00] border border-[#0B0B0D] text-[#0B0B0D]">
              <StickyNote size={24} />
            </div>
            <p className="font-display text-base font-black">
              {searchQuery ? "Catatan tidak ditemukan" : "Belum ada catatan"}
            </p>
            <p className="text-xs font-semibold text-d2-muted max-w-xs mx-auto">
              Tap tombol <strong>+</strong> di kanan bawah untuk mulai menulis catatan pribadi atau pasang alarm pengingat.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {filteredNotes.map((note, idx) => (
              <div
                key={note.id}
                onClick={() => openEditEditor(note)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") openEditEditor(note);
                }}
                className={cn(
                  "group relative flex flex-col justify-between rounded-3xl bg-white p-4 text-left transition active:scale-[0.98] cursor-pointer min-h-[145px]",
                  isCreso
                    ? cn(
                        "border-[1.5px] border-[#0B0B0D]/15 border-t-4 shadow-[0_6px_18px_rgba(11,11,13,0.05)] hover:border-[#0B0B0D]/40",
                        CARD_ACCENTS[idx % CARD_ACCENTS.length]
                      )
                    : "border-2 border-d2-dark shadow-neo-sm hover:-translate-y-0.5",
                  note.done && "opacity-60"
                )}
              >
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <h3
                      className={cn(
                        "font-display text-sm font-black leading-snug line-clamp-2",
                        note.done && "line-through text-d2-muted"
                      )}
                    >
                      {note.title}
                    </h3>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        void handleToggleDone(note);
                      }}
                      aria-label={note.done ? "Tandai belum selesai" : "Tandai selesai"}
                      className={cn(
                        "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition",
                        note.done
                          ? "border-[#0B0B0D] bg-[#CDFF00] text-[#0B0B0D]"
                          : "border-[#0B0B0D]/30 bg-white text-transparent hover:border-[#0B0B0D]"
                      )}
                    >
                      <Check size={11} strokeWidth={3} />
                    </button>
                  </div>

                  {note.body && (
                    <p className="text-xs font-medium text-[#6B7280] line-clamp-4 whitespace-pre-line leading-relaxed">
                      {note.body}
                    </p>
                  )}
                </div>

                <div className="mt-3 pt-2 border-t border-black/5 flex flex-wrap items-center justify-between gap-1.5">
                  {note.remindAt ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#FFE6F0] px-2 py-0.5 text-[10px] font-extrabold text-[#FF2B7A]">
                      <AlarmClock size={10} />
                      {format(parseISO(note.remindAt), "dd MMM, HH:mm")}
                    </span>
                  ) : (
                    <span className="text-[10px] font-semibold text-[#9CA3AF]">
                      {format(parseISO(note.createdAt), "dd MMM")}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Floating Compose "+" Button (Phone Notes Style) */}
        <button
          type="button"
          onClick={openNewEditor}
          aria-label="Buat catatan baru"
          className={cn(
            "fixed right-5 bottom-24 lg:bottom-8 z-30 flex h-14 w-14 items-center justify-center rounded-full shadow-lg transition hover:scale-105 active:scale-95",
            isCreso
              ? "bg-[#CDFF00] text-[#0B0B0D] border-[1.5px] border-[#0B0B0D]"
              : "bg-d2-coral text-white border-2 border-d2-dark shadow-neo"
          )}
        >
          <Plus size={26} strokeWidth={2.8} />
        </button>

        {/* Full-Screen / Sheet Phone Note Editor Modal */}
        {isEditorOpen && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4">
            <form
              onSubmit={handleSaveNote}
              className="flex flex-col w-full h-[92dvh] sm:h-auto sm:max-h-[85vh] sm:max-w-lg rounded-t-3xl sm:rounded-3xl bg-white border-t-[1.5px] sm:border-[1.5px] border-[#0B0B0D] overflow-hidden shadow-2xl"
            >
              {/* Editor Top Bar */}
              <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-black/10">
                <button
                  type="button"
                  onClick={() => setIsEditorOpen(false)}
                  className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-bold text-[#4B5563] hover:bg-[#F3F4F6]"
                >
                  <ArrowLeft size={16} />
                  <span>Batal</span>
                </button>

                <div className="flex items-center gap-2">
                  {editingNoteId && (
                    <button
                      type="button"
                      onClick={() => {
                        const target = notes.find((n) => n.id === editingNoteId);
                        if (target) void handleDelete(target);
                      }}
                      className="flex h-9 w-9 items-center justify-center rounded-full text-rose-600 hover:bg-rose-50 transition"
                      aria-label="Hapus catatan"
                    >
                      <Trash2 size={17} />
                    </button>
                  )}
                  <button
                    type="submit"
                    className={cn(
                      "rounded-full px-4 py-1.5 text-xs font-black transition active:scale-95",
                      isCreso
                        ? "bg-[#2219E3] text-white"
                        : "bg-d2-dark text-white"
                    )}
                  >
                    Simpan
                  </button>
                </div>
              </div>

              {/* Editor Body */}
              <div className="flex-1 overflow-y-auto p-5 space-y-3">
                <input
                  type="text"
                  required
                  
                  maxLength={200}
                  placeholder="Judul catatan..."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-transparent font-display text-xl sm:text-2xl font-black text-[#0B0B0D] placeholder:text-[#9CA3AF] focus:outline-none"
                />
                <textarea
                  rows={10}
                  maxLength={5000}
                  placeholder="Mulai mengetik catatan pribadimu di sini..."
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  className="w-full bg-transparent text-sm sm:text-base font-medium text-[#1F2937] placeholder:text-[#9CA3AF] focus:outline-none resize-none leading-relaxed"
                />
              </div>

              {/* Editor Bottom Smartphone-Style Alarm Toolbar */}
              <div className="border-t border-black/10 bg-[#F8F9FB] px-4 py-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-black text-[#0B0B0D]">
                    <AlarmClock size={15} className="text-[#FF2B7A]" />
                    <span>Alarm Pengingat</span>
                  </span>
                  {remindAt && (
                    <button
                      type="button"
                      onClick={() => setRemindAt("")}
                      className="rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold text-rose-600 hover:bg-rose-100"
                    >
                      Matikan Alarm
                    </button>
                  )}
                </div>

                {/* Quick Smartphone Alarm Preset Chips */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                  {[
                    {
                      label: "Hari ini 19:00",
                      getValue: () => `${format(new Date(), "yyyy-MM-dd")}T19:00`,
                    },
                    {
                      label: "Besok 08:00",
                      getValue: () => {
                        const d = new Date();
                        d.setDate(d.getDate() + 1);
                        return `${format(d, "yyyy-MM-dd")}T08:00`;
                      },
                    },
                    {
                      label: "Besok 19:00",
                      getValue: () => {
                        const d = new Date();
                        d.setDate(d.getDate() + 1);
                        return `${format(d, "yyyy-MM-dd")}T19:00`;
                      },
                    },
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setRemindAt(preset.getValue())}
                      className="shrink-0 rounded-full border border-[#0B0B0D]/15 bg-white px-2.5 py-1 text-[11px] font-bold text-[#0B0B0D] hover:bg-[#CDFF00] hover:border-[#0B0B0D] transition"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                {/* Separate Date & Big Clock Time Picker */}
                <div className="grid grid-cols-2 gap-2">
                  <label className="flex flex-col rounded-2xl border border-[#0B0B0D]/15 bg-white px-3 py-2">
                    <span className="text-[10px] font-bold uppercase text-[#6B7280]">
                      Tanggal
                    </span>
                    <input
                      type="date"
                      value={remindAt ? remindAt.split("T")[0] : ""}
                      onChange={(e) => {
                        const datePart = e.target.value;
                        if (!datePart) {
                          setRemindAt("");
                        } else {
                          const timePart = remindAt?.split("T")[1] || "08:00";
                          setRemindAt(`${datePart}T${timePart}`);
                        }
                      }}
                      className="mt-0.5 bg-transparent text-xs sm:text-sm font-black text-[#0B0B0D] focus:outline-none"
                    />
                  </label>

                  <label className="flex flex-col rounded-2xl border border-[#0B0B0D]/15 bg-white px-3 py-2">
                    <span className="text-[10px] font-bold uppercase text-[#6B7280]">
                      Jam Alarm
                    </span>
                    <input
                      type="time"
                      value={remindAt ? remindAt.split("T")[1] || "" : ""}
                      onChange={(e) => {
                        const timePart = e.target.value;
                        if (!timePart) {
                          setRemindAt("");
                        } else {
                          const datePart =
                            remindAt?.split("T")[0] ||
                            format(new Date(), "yyyy-MM-dd");
                          setRemindAt(`${datePart}T${timePart}`);
                        }
                      }}
                      className="mt-0.5 bg-transparent font-display text-sm sm:text-base font-black text-[#2219E3] focus:outline-none"
                    />
                  </label>
                </div>

                {!hasAndroidAlarm && (
                  <p className="text-[10px] font-semibold text-[#9CA3AF]">
                    Alarm notifikasi HP aktif otomatis di Melodi.apk terbaru.
                  </p>
                )}
              </div>
            </form>
          </div>
        )}
      </div>
    </AppShell>
  );
}

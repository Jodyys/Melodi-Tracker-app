"use client";

import { useEffect, useRef, useState } from "react";

export const NOTES_KEY = "melodi_personal_notes_v1";
const DISMISSED_KEY = "melodi_dismissed_note_alarms";

export interface PersonalNote {
  id: string;
  alarmId: number;
  title: string;
  body: string;
  remindAt?: string;
  repeatDaily?: boolean;
  done: boolean;
  createdAt: string;
}

export function noteAlarmTime(note: PersonalNote, next = false) {
  const start = new Date(note.remindAt ?? "");
  const now = new Date();
  if (!note.repeatDaily || start >= now) return start.getTime();

  const occurrence = new Date(now);
  occurrence.setHours(start.getHours(), start.getMinutes(), 0, 0);
  if (next && occurrence <= now) occurrence.setDate(occurrence.getDate() + 1);
  return occurrence.getTime();
}

export function NoteAlarmPopup() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [activeAlarm, setActiveAlarm] = useState<{ note: PersonalNote; time: number } | null>(null);
  const activeNote = activeAlarm?.note;

  useEffect(() => {
    let lastNotes: string | null = null;
    let lastDismissed: string | null = null;
    let notes: PersonalNote[] = [];
    let dismissed: Record<string, string | number> = {};

    function checkAlarms() {
      if (
        document.hidden || dialog.current?.open || document.querySelector("[data-app-locked]") ||
        ["/", "/login", "/register", "/widget"].includes(location.pathname)
      ) return;
      try {
        const rawNotes = localStorage.getItem(NOTES_KEY) ?? "[]";
        if (rawNotes !== lastNotes) {
          const stored: PersonalNote[] = JSON.parse(rawNotes);
          notes = stored.filter(note => !note.done && note.remindAt);
          lastNotes = rawNotes;
        }
        if (!notes.length) return;

        const rawDismissed = localStorage.getItem(DISMISSED_KEY) ?? "{}";
        if (rawDismissed !== lastDismissed) {
          dismissed = JSON.parse(rawDismissed);
          lastDismissed = rawDismissed;
        }

        const now = Date.now();
        for (const note of notes) {
          const time = noteAlarmTime(note);
          if (time <= now && dismissed[note.id] !== time &&
              (note.repeatDaily || dismissed[note.id] !== note.remindAt)) {
            setActiveAlarm({ note, time });
            dialog.current?.showModal();
            break;
          }
        }
      } catch {
        // Ignore unavailable or invalid local storage.
      }
    }

    checkAlarms();
    const timer = window.setInterval(checkAlarms, 1000);
    document.addEventListener("visibilitychange", checkAlarms);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", checkAlarms);
    };
  }, []);

  const dismiss = () => {
    if (activeAlarm) {
      try {
        const dismissed = JSON.parse(localStorage.getItem(DISMISSED_KEY) ?? "{}");
        localStorage.setItem(DISMISSED_KEY, JSON.stringify({
          ...dismissed,
          [activeAlarm.note.id]: activeAlarm.time,
        }));
      } catch {
        // The dialog can still be closed without persistent storage.
      }
    }
    setActiveAlarm(null);
  };

  return (
    <dialog ref={dialog} onClose={dismiss} aria-labelledby="note-alarm-title"
      className="m-auto w-[90vw] max-w-sm rounded-2xl border-2 border-d2-dark bg-white p-5 text-d2-dark backdrop:bg-black/50">
      <p className="mb-1 text-sm font-bold text-d2-muted">Alarm Notes</p>
      <h2 id="note-alarm-title" className="break-words text-xl font-black">{activeNote?.title}</h2>
      {activeNote?.body && <p className="mt-2 whitespace-pre-wrap break-words">{activeNote.body}</p>}
      <form method="dialog">
        <button className="mt-4 min-h-11 w-full rounded-xl bg-d2-dark px-4 font-bold text-white">Tutup</button>
      </form>
    </dialog>
  );
}

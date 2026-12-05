"use client";

import { useEffect, useRef, useState } from "react";
import { AlarmClock, Volume2, X } from "lucide-react";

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

function playAlarmSound() {
  try {
    const AudioContextClass = window.AudioContext;
    if (!AudioContextClass) return;
    const context = new AudioContextClass();
    void context.resume().then(() => {
      const gain = context.createGain();
      gain.gain.value = 0.12;
      gain.connect(context.destination);
      [880, 660, 880].forEach((frequency, index) => {
        const oscillator = context.createOscillator();
        oscillator.type = "sine";
        oscillator.frequency.value = frequency;
        oscillator.connect(gain);
        const start = context.currentTime + index * 0.32;
        oscillator.start(start);
        oscillator.stop(start + 0.18);
      });
      window.setTimeout(() => void context.close(), 1500);
    }).catch(() => undefined);
  } catch {
    // Browser autoplay policies may block sound before the user interacts with the page.
  }
}

export function NoteAlarmPopup() {
  const activeKey = useRef<string | null>(null);
  const [activeAlarm, setActiveAlarm] = useState<{ note: PersonalNote; time: number } | null>(null);
  const activeNote = activeAlarm?.note;

  useEffect(() => {
    let lastNotes: string | null = null;
    let lastDismissed: string | null = null;
    let notes: PersonalNote[] = [];
    let dismissed: Record<string, string | number> = {};

    function checkAlarms() {
      if (document.hidden || activeKey.current || document.querySelector("[data-app-locked]") ||
          ["/", "/login", "/register", "/widget"].includes(location.pathname)) return;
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
            activeKey.current = `${note.id}:${time}`;
            setActiveAlarm({ note, time });
            playAlarmSound();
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
        localStorage.setItem(DISMISSED_KEY, JSON.stringify({ ...dismissed, [activeAlarm.note.id]: activeAlarm.time }));
      } catch {
        // The notification can still be closed without persistent storage.
      }
    }
    activeKey.current = null;
    setActiveAlarm(null);
  };

  if (!activeNote) return null;

  return (
    <div role="alert" aria-live="assertive" className="fixed left-1/2 top-3 z-[9999] w-[min(94vw,30rem)] -translate-x-1/2 animate-in slide-in-from-top-4 fade-in duration-300 sm:top-5">
      <div className="flex items-start gap-3 rounded-2xl border-[2.5px] border-d2-dark bg-d2-coral-light p-4 text-d2-dark shadow-neo-lg">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-d2-dark bg-white"><AlarmClock size={21} /></span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-black uppercase tracking-wide">Waktunya mencatat</p>
          <p className="mt-0.5 break-words font-display text-lg font-black leading-tight">{activeNote.title}</p>
          {activeNote.body && <p className="mt-1 break-words text-sm font-medium">{activeNote.body}</p>}
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={playAlarmSound} className="inline-flex min-h-10 items-center gap-2 rounded-xl border-2 border-d2-dark bg-white px-3 text-sm font-bold"><Volume2 size={16} />Bunyikan suara</button>
            <button type="button" onClick={dismiss} className="min-h-10 rounded-xl border-2 border-d2-dark bg-d2-dark px-4 text-sm font-bold text-white">Tutup alarm</button>
          </div>
        </div>
        <button type="button" onClick={dismiss} aria-label="Tutup alarm" className="grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 border-d2-dark bg-white"><X size={16} /></button>
      </div>
    </div>
  );
}

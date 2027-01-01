"use client";

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;
  try {
    return new AudioCtx();
  } catch {
    return null;
  }
}

/**
 * Bright two-tone fintech transfer chime (C6 -> G6) inspired by Rupopi.
 * Uses pure Web Audio API so it works offline and inside Android WebView.
 */
export function playSuccessChime(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const notes = [
      { freq: 1046.5, start: 0, dur: 0.16, gain: 0.14 }, // C6
      { freq: 1567.98, start: 0.11, dur: 0.34, gain: 0.18 }, // G6
    ];

    for (const n of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(n.freq, now + n.start);
      gain.gain.setValueAtTime(0.001, now + n.start);
      gain.gain.exponentialRampToValueAtTime(n.gain, now + n.start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + n.start + n.dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + n.start);
      osc.stop(now + n.start + n.dur + 0.02);
    }

    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 650);
  } catch {
    // Ignore autoplay restriction if user gesture expired
  }
}

/**
 * Subtle UI pop sound for floating toast notifications.
 */
export function playToastSound(type: "success" | "info" | "error" = "info"): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const notes =
      type === "success"
        ? [
            { freq: 880, start: 0, dur: 0.1, gain: 0.09 },
            { freq: 1318.5, start: 0.07, dur: 0.18, gain: 0.11 },
          ]
        : type === "error"
        ? [
            { freq: 340, start: 0, dur: 0.12, gain: 0.1 },
            { freq: 260, start: 0.1, dur: 0.18, gain: 0.1 },
          ]
        : [{ freq: 740, start: 0, dur: 0.12, gain: 0.08 }];

    for (const n of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(n.freq, now + n.start);
      gain.gain.setValueAtTime(0.001, now + n.start);
      gain.gain.exponentialRampToValueAtTime(n.gain, now + n.start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + n.start + n.dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + n.start);
      osc.stop(now + n.start + n.dur + 0.02);
    }

    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 450);
  } catch {
    // Ignore autoplay restriction
  }
}

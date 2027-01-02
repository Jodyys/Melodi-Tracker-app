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
 * Warm, musical Payment Success Chime (Apple Pay / GoPay inspired).
 * Plays a silky ascending C-major marimba/bell chord (C5 -> E5 -> G5 -> C6)
 * through a soft low-pass filter so it sounds lush and never harsh.
 */
export function playSuccessChime(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(2400, now);
    filter.connect(ctx.destination);

    const notes = [
      { freq: 523.25, start: 0.0, dur: 0.24, gain: 0.13 }, // C5
      { freq: 659.25, start: 0.075, dur: 0.26, gain: 0.14 }, // E5
      { freq: 783.99, start: 0.15, dur: 0.3, gain: 0.15 }, // G5
      { freq: 1046.5, start: 0.23, dur: 0.55, gain: 0.16 }, // C6 (sparkle sustain)
    ];

    for (const n of notes) {
      // Fundamental warm triangle
      const oscMain = ctx.createOscillator();
      const gainMain = ctx.createGain();
      oscMain.type = "triangle";
      oscMain.frequency.setValueAtTime(n.freq, now + n.start);

      gainMain.gain.setValueAtTime(0.0001, now + n.start);
      gainMain.gain.linearRampToValueAtTime(n.gain, now + n.start + 0.014);
      gainMain.gain.exponentialRampToValueAtTime(0.0001, now + n.start + n.dur);

      oscMain.connect(gainMain);
      gainMain.connect(filter);
      oscMain.start(now + n.start);
      oscMain.stop(now + n.start + n.dur + 0.03);

      // Soft octave-up sine shimmer
      const oscHarm = ctx.createOscillator();
      const gainHarm = ctx.createGain();
      oscHarm.type = "sine";
      oscHarm.frequency.setValueAtTime(n.freq * 2, now + n.start);

      gainHarm.gain.setValueAtTime(0.0001, now + n.start);
      gainHarm.gain.linearRampToValueAtTime(n.gain * 0.22, now + n.start + 0.012);
      gainHarm.gain.exponentialRampToValueAtTime(
        0.0001,
        now + n.start + n.dur * 0.65
      );

      oscHarm.connect(gainHarm);
      gainHarm.connect(filter);
      oscHarm.start(now + n.start);
      oscHarm.stop(now + n.start + n.dur * 0.7 + 0.02);
    }

    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 950);
  } catch {
    // Ignore autoplay restriction if user gesture expired
  }
}

/**
 * Soft, pleasant UI feedback pop for centered toast notifications.
 */
export function playToastSound(type: "success" | "info" | "error" = "info"): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1800, now);
    filter.connect(ctx.destination);

    const notes =
      type === "success"
        ? [
            { freq: 587.33, start: 0, dur: 0.12, gain: 0.08 },
            { freq: 880, start: 0.065, dur: 0.2, gain: 0.09 },
          ]
        : type === "error"
        ? [
            { freq: 311.13, start: 0, dur: 0.13, gain: 0.09 },
            { freq: 233.08, start: 0.09, dur: 0.18, gain: 0.09 },
          ]
        : [{ freq: 523.25, start: 0, dur: 0.12, gain: 0.07 }];

    for (const n of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(n.freq, now + n.start);
      gain.gain.setValueAtTime(0.0001, now + n.start);
      gain.gain.linearRampToValueAtTime(n.gain, now + n.start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + n.start + n.dur);
      osc.connect(gain);
      gain.connect(filter);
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

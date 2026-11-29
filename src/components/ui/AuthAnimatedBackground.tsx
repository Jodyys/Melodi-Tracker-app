"use client";

import Image from "next/image";
import React from "react";

/**
 * Lightweight, GPU-composited Neo-Brutalist animated background
 * for /login and /register on both desktop and mobile.
 */
export function AuthAnimatedBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Subtle Neo-Brutalist dot-grid texture */}
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage: "radial-gradient(#141414 1.25px, transparent 1.25px)",
          backgroundSize: "24px 24px",
        }}
      />

      {/* Soft Pastel Ambient Blobs */}
      <div className="absolute -top-20 -left-20 h-64 w-64 sm:h-96 sm:w-96 rounded-full bg-d2-mint/30 blur-2xl animate-capy-float" />
      <div className="absolute top-1/3 -right-24 h-64 w-64 sm:h-96 sm:w-96 rounded-full bg-d2-lavender/40 blur-2xl animate-capy-croc" />
      <div className="absolute -bottom-24 left-1/4 h-64 w-64 sm:h-80 sm:w-80 rounded-full bg-d2-butter/40 blur-2xl animate-capy-rain" />

      {/* Floating Neo-Brutalist Mini Stickers & Badges (Visible on Mobile & Desktop) */}
      <div className="absolute top-16 left-3 sm:top-24 sm:left-10 animate-capy-float opacity-85">
        <div className="rounded-2xl border-2 border-d2-dark bg-d2-butter px-2.5 py-1.5 shadow-neo-sm -rotate-6 flex items-center gap-1.5">
          <Image width={36} height={36}
            src="/mascots/capy-boba-love.png"
            alt=""
            className="h-7 w-7 sm:h-9 sm:w-9 object-contain"
          />
          <span className="hidden sm:inline font-display text-xs font-black text-d2-dark">
            Cuan Berdua!
          </span>
        </div>
      </div>

      <div className="absolute top-20 right-3 sm:top-28 sm:right-12 animate-capy-donut opacity-85">
        <div className="rounded-2xl border-2 border-d2-dark bg-d2-mint px-2.5 py-1.5 shadow-neo-sm rotate-6 flex items-center gap-1.5">
          <span className="text-base sm:text-lg">💸</span>
          <span className="font-display text-[10px] sm:text-xs font-black text-d2-dark">
            +Rp
          </span>
        </div>
      </div>

      <div className="absolute bottom-24 left-4 sm:bottom-28 sm:left-14 animate-capy-sip opacity-85">
        <div className="rounded-2xl border-2 border-d2-dark bg-d2-lavender px-2.5 py-1.5 shadow-neo-sm rotate-3 flex items-center gap-1.5">
          <Image width={36} height={36}
            src="/mascots/capy-hold-love.png"
            alt=""
            className="h-7 w-7 sm:h-9 sm:w-9 object-contain"
          />
          <span className="hidden sm:inline font-display text-xs font-black text-d2-dark">
            Tanpa Drama
          </span>
        </div>
      </div>

      <div className="absolute bottom-16 right-4 sm:bottom-20 sm:right-14 animate-capy-bounce opacity-85">
        <div className="rounded-2xl border-2 border-d2-dark bg-d2-coral-light px-2.5 py-1.5 shadow-neo-sm -rotate-6 flex items-center gap-1.5">
          <Image width={36} height={36}
            src="/mascots/capy-scooter-ride.png"
            alt=""
            className="h-7 w-7 sm:h-9 sm:w-9 object-contain"
          />
          <span className="hidden sm:inline font-display text-xs font-black text-d2-dark">
            Real-Time
          </span>
        </div>
      </div>
    </div>
  );
}

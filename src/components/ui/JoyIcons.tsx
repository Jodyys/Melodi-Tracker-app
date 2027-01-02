"use client";

import React from "react";

/* ============================================================================
 * BESPOKE JOY DASHBOARD QUICK-ACTION ICONS (Glossy 3D-Layered Vector Art)
 * ========================================================================== */

export function JoyActionCatatIcon({ className = "h-14 w-14" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="joyCatatBg" x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
          <stop stopColor="#34D399" />
          <stop offset="1" stopColor="#059669" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="18" fill="url(#joyCatatBg)" />
      <rect x="4" y="4" width="56" height="26" rx="15" fill="white" fillOpacity="0.16" />
      {/* Receipt Card */}
      <path
        d="M21 16C21 14.3431 22.3431 13 24 13H40C41.6569 13 43 14.3431 43 16V48.5L39 45.8L35.5 48.5L32 45.8L28.5 48.5L25 45.8L21 48.5V16Z"
        fill="white"
      />
      {/* Plus Badge */}
      <circle cx="32" cy="25" r="6" fill="#10B981" />
      <path d="M32 22V28M29 25H35" stroke="white" strokeWidth="2.4" strokeLinecap="round" />
      {/* Receipt Lines */}
      <rect x="26" y="34.5" width="12" height="2.6" rx="1.3" fill="#A7F3D0" />
      <rect x="26" y="39.5" width="8.5" height="2.6" rx="1.3" fill="#D1FAE5" />
    </svg>
  );
}

export function JoyActionBudgetIcon({ className = "h-14 w-14" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="joyBudgetBg" x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
          <stop stopColor="#A78BFA" />
          <stop offset="1" stopColor="#6D28D9" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="18" fill="url(#joyBudgetBg)" />
      <rect x="4" y="4" width="56" height="26" rx="15" fill="white" fillOpacity="0.16" />
      {/* Pie / Target Disc */}
      <circle cx="30" cy="34" r="15" fill="white" fillOpacity="0.95" />
      <path d="M30 19C38.2843 19 45 25.7157 45 34H30V19Z" fill="#FDE047" />
      <circle cx="30" cy="34" r="5" fill="#7C3AED" />
      {/* Sparkle Accent */}
      <path
        d="M46 15L47.4 18.6L51 20L47.4 21.4L46 25L44.6 21.4L41 20L44.6 18.6L46 15Z"
        fill="#FEF08A"
      />
    </svg>
  );
}

export function JoyActionNabungIcon({ className = "h-14 w-14" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="joyNabungBg" x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FB923C" />
          <stop offset="1" stopColor="#EA580C" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="18" fill="url(#joyNabungBg)" />
      <rect x="4" y="4" width="56" height="26" rx="15" fill="white" fillOpacity="0.18" />
      {/* Golden Coin Dropping In */}
      <circle cx="32" cy="18" r="5.5" fill="#FDE047" stroke="#F59E0B" strokeWidth="1.5" />
      {/* Cute Piggy Bank Body */}
      <rect x="17" y="26" width="29" height="20" rx="10" fill="white" />
      <rect x="43" y="33" width="5.5" height="6.5" rx="2.5" fill="#FED7AA" />
      <circle cx="38" cy="33" r="1.8" fill="#EA580C" />
      <rect x="26" y="28.5" width="9" height="2.4" rx="1.2" fill="#FDBA74" />
      {/* Little Legs */}
      <rect x="22" y="44" width="4.5" height="5" rx="2" fill="white" />
      <rect x="36" y="44" width="4.5" height="5" rx="2" fill="white" />
    </svg>
  );
}

export function JoyActionCatatanIcon({ className = "h-14 w-14" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="joyNoteBg" x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
          <stop stopColor="#38BDF8" />
          <stop offset="1" stopColor="#0284C7" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="18" fill="url(#joyNoteBg)" />
      <rect x="4" y="4" width="56" height="26" rx="15" fill="white" fillOpacity="0.18" />
      {/* Sticky Note Sheet */}
      <path
        d="M18 20C18 17.7909 19.7909 16 22 16H42C44.2091 16 46 17.7909 46 20V38L36 48H22C19.7909 48 18 46.2091 18 44V20Z"
        fill="white"
      />
      <path d="M36 48V40C36 38.8954 36.8954 38 38 38H46L36 48Z" fill="#BAE6FD" />
      {/* Note Lines */}
      <rect x="23" y="23" width="17" height="3" rx="1.5" fill="#38BDF8" />
      <rect x="23" y="29.5" width="13" height="2.8" rx="1.4" fill="#7DD3FC" />
      <rect x="23" y="35.5" width="9" height="2.8" rx="1.4" fill="#BAE6FD" />
    </svg>
  );
}

/* ============================================================================
 * CUSTOM DUOTONE BOTTOM NAV ICONS (Beranda, Rencana, Dompet, Profil)
 * ========================================================================== */

export function JoyNavBerandaIcon({ active }: { active: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-[20px] w-[20px]" fill="none" aria-hidden="true">
      <path
        d="M4 10.6C4 9.7 4.42 8.85 5.14 8.31L10.64 4.18C11.45 3.58 12.55 3.58 13.36 4.18L18.86 8.31C19.58 8.85 20 9.7 20 10.6V18.2C20 19.47 18.97 20.5 17.7 20.5H6.3C5.03 20.5 4 19.47 4 18.2V10.6Z"
        fill={active ? "currentColor" : "none"}
        fillOpacity={active ? 0.22 : 0}
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      <path
        d="M9.5 20.5V14.5C9.5 13.67 10.17 13 11 13H13C13.83 13 14.5 13.67 14.5 14.5V20.5"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function JoyNavRencanaIcon({ active }: { active: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-[20px] w-[20px]" fill="none" aria-hidden="true">
      <rect
        x="3.5"
        y="4.5"
        width="17"
        height="16"
        rx="4"
        fill={active ? "currentColor" : "none"}
        fillOpacity={active ? 0.22 : 0}
        stroke="currentColor"
        strokeWidth="2.1"
      />
      <path d="M8 2.8V6M16 2.8V6M3.5 9.5H20.5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
      <path
        d="M9 14.5L11.2 16.6L15.3 12.6"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function JoyNavDompetIcon({ active }: { active: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-[20px] w-[20px]" fill="none" aria-hidden="true">
      <rect
        x="3"
        y="5.5"
        width="18"
        height="13.5"
        rx="3.8"
        fill={active ? "currentColor" : "none"}
        fillOpacity={active ? 0.22 : 0}
        stroke="currentColor"
        strokeWidth="2.1"
      />
      <path
        d="M15.5 10.2H21V14.2H15.5C14.4 14.2 13.5 13.3 13.5 12.2C13.5 11.1 14.4 10.2 15.5 10.2Z"
        fill={active ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="2"
      />
    </svg>
  );
}

export function JoyNavProfilIcon({ active }: { active: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-[20px] w-[20px]" fill="none" aria-hidden="true">
      <circle
        cx="12"
        cy="8.2"
        r="3.8"
        fill={active ? "currentColor" : "none"}
        fillOpacity={active ? 0.24 : 0}
        stroke="currentColor"
        strokeWidth="2.1"
      />
      <path
        d="M5 19.2C5.6 15.9 8.4 14 12 14C15.6 14 18.4 15.9 19 19.2"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
    </svg>
  );
}

"use client";

import React, { useEffect, useRef } from "react";
import { List, Sparkles, Wallet, X } from "lucide-react";
import { formatIDR } from "@/utils/currency";
import { playSuccessChime } from "@/utils/soundFeedback";

interface JoySuccessCelebrationProps {
  isOpen: boolean;
  title?: string;
  amount: number;
  type: "income" | "expense";
  description: string;
  voucherSaved?: number;
  onClose: () => void;
}

type ConfettiShape = "rect" | "circle" | "triangle";

interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  shape: ConfettiShape;
  color: string;
  rotation: number;
  vRot: number;
}

const CONFETTI_COLORS = ["#FDD231", "#FF4D5A", "#3B82F6", "#FFFFFF", "#4ADE80"];
const CONFETTI_SHAPES: ConfettiShape[] = ["rect", "circle", "triangle"];

export function JoySuccessCelebration({
  isOpen,
  title = "Transaksi Berhasil Dicatat!",
  amount,
  type,
  description,
  voucherSaved,
  onClose,
}: JoySuccessCelebrationProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    playSuccessChime();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const resize = () => {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const particles: ConfettiParticle[] = [];

    for (let i = 0; i < 110; i += 1) {
      const fromCenter = i < 70;
      const startX = fromCenter
        ? vw * 0.5 + (Math.random() - 0.5) * vw * 0.2
        : Math.random() * vw;
      const startY = fromCenter
        ? vh * 0.32 + (Math.random() - 0.5) * 30
        : -10 - Math.random() * 80;

      const angle = fromCenter
        ? -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.5
        : Math.PI / 2 + (Math.random() - 0.5) * 0.6;
      const speed = fromCenter ? 4 + Math.random() * 11 : 2.5 + Math.random() * 5;

      particles.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 5 + Math.random() * 6,
        shape: CONFETTI_SHAPES[i % CONFETTI_SHAPES.length],
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        rotation: Math.random() * 360,
        vRot: (Math.random() - 0.5) * 14,
      });
    }

    const startTime = performance.now();
    const DURATION_MS = 2400;
    const FADE_START_MS = 1600;
    let rafId = 0;

    const animate = (now: number) => {
      const elapsed = now - startTime;
      if (elapsed >= DURATION_MS) {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        return;
      }

      const globalAlpha =
        elapsed <= FADE_START_MS
          ? 1
          : Math.max(0, 1 - (elapsed - FADE_START_MS) / (DURATION_MS - FADE_START_MS));

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      ctx.save();
      ctx.globalAlpha = globalAlpha;

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.2;
        p.vx *= 0.99;
        p.rotation += p.vRot;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.fillStyle = p.color;

        if (p.shape === "rect") {
          ctx.fillRect(-p.size / 2, -p.size * 0.35, p.size, p.size * 0.65);
        } else if (p.shape === "circle") {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.42, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.moveTo(0, -p.size * 0.55);
          ctx.lineTo(p.size * 0.55, p.size * 0.45);
          ctx.lineTo(-p.size * 0.55, p.size * 0.45);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      ctx.restore();
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[120] flex flex-col items-center justify-between overflow-hidden bg-[#13AD50] px-5 pt-6 pb-8 sm:py-10 text-white select-none animate-in fade-in duration-200"
    >
      <style>{`
        @keyframes paySuccessPop {
          0% { transform: scale(0.3); opacity: 0; }
          60% { transform: scale(1.1); opacity: 1; }
          80% { transform: scale(0.95); }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes paySuccessRing {
          0% { transform: scale(0.6); opacity: 0.75; }
          100% { transform: scale(1.75); opacity: 0; }
        }
        @keyframes paySuccessCheck {
          0% { stroke-dashoffset: 80; }
          100% { stroke-dashoffset: 0; }
        }
        @keyframes paySuccessBurst {
          0% { transform: scale(0.2); opacity: 0; }
          40% { opacity: 1; }
          100% { transform: scale(1.25); opacity: 0; }
        }
        @keyframes paySuccessSlideUp {
          0% { transform: translateY(24px); opacity: 0; }
          100% { transform: translateY(0); opacity: 1; }
        }
        @keyframes capySpringIn {
          0% { opacity: 0; transform: scale(0.6) translateY(34px); }
          65% { opacity: 1; transform: scale(1.05) translateY(-5px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes capyGentleBreath {
          0%, 100% { transform: translateY(0px) scale(1); }
          50% { transform: translateY(-5px) scale(1.02); }
        }
        .pay-pop { animation: paySuccessPop 0.55s cubic-bezier(0.22, 1.35, 0.36, 1) forwards; }
        .pay-ring-1 { animation: paySuccessRing 1.3s ease-out 0.15s infinite; }
        .pay-ring-2 { animation: paySuccessRing 1.3s ease-out 0.55s infinite; }
        .pay-check {
          stroke-dasharray: 80;
          stroke-dashoffset: 80;
          animation: paySuccessCheck 0.45s cubic-bezier(0.65, 0, 0.35, 1) 0.25s forwards;
        }
        .pay-burst { animation: paySuccessBurst 0.85s ease-out 0.2s forwards; }
        .pay-card-up { animation: paySuccessSlideUp 0.5s cubic-bezier(0.22, 1, 0.36, 1) 0.18s both; }
        .capy-motion {
          animation:
            capySpringIn 0.65s cubic-bezier(0.16, 1, 0.3, 1) 0.15s both,
            capyGentleBreath 3s ease-in-out 0.85s infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .pay-pop, .pay-ring-1, .pay-ring-2, .pay-check, .pay-burst, .pay-card-up, .capy-motion {
            animation: none !important;
            stroke-dashoffset: 0 !important;
            opacity: 1 !important;
          }
        }
      `}</style>

      {/* Clean Emerald Sunburst Radial Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: `
            radial-gradient(circle at 50% 38%, rgba(74, 232, 133, 0.38) 0%, rgba(19, 173, 80, 0) 62%),
            repeating-conic-gradient(
              from 0deg at 50% 38%,
              rgba(255, 255, 255, 0.08) 0deg 10deg,
              transparent 10deg 22.5deg
            )
          `,
        }}
      />

      {/* Full-Screen Canvas Confetti Layer */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 z-[130] h-screen w-screen"
      />

      {/* Top-Left Close Button */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Tutup"
        className="absolute left-5 top-5 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-black/15 text-white backdrop-blur-xs transition hover:bg-black/25 active:scale-95"
      >
        <X size={20} strokeWidth={2.6} />
      </button>

      {/* Top: Animated Payment Success Checkmark + Title */}
      <div className="relative z-10 mt-6 flex flex-col items-center text-center">
        <div className="relative flex h-28 w-28 items-center justify-center">
          {/* Expanding Ripple Rings */}
          <span className="pay-ring-1 pointer-events-none absolute h-20 w-20 rounded-full border-2 border-white/60" />
          <span className="pay-ring-2 pointer-events-none absolute h-20 w-20 rounded-full border-2 border-[#FDD231]/70" />

          {/* Radiating Sparkle Dots Burst */}
          <svg
            viewBox="0 0 180 180"
            className="pay-burst pointer-events-none absolute inset-0 h-full w-full"
            fill="none"
          >
            <circle cx="90" cy="14" r="5" fill="#FDD231" />
            <circle cx="152" cy="46" r="4" fill="#FFFFFF" />
            <circle cx="164" cy="112" r="5" fill="#FDD231" />
            <circle cx="122" cy="162" r="4" fill="#FFFFFF" />
            <circle cx="54" cy="160" r="5" fill="#FDD231" />
            <circle cx="18" cy="108" r="4" fill="#FFFFFF" />
            <circle cx="30" cy="46" r="5" fill="#FDD231" />
          </svg>

          {/* Main Animated Payment Success Checkmark Badge */}
          <div className="pay-pop relative flex h-20 w-20 items-center justify-center rounded-full bg-white shadow-[0_14px_34px_rgba(0,0,0,0.2)]">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#22C55E] to-[#10A352] p-3">
              <svg viewBox="0 0 52 52" className="h-10 w-10" fill="none">
                <path
                  d="M14 27.5L22.5 36L38.5 18"
                  stroke="#FFFFFF"
                  strokeWidth="5.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="pay-check"
                />
              </svg>
            </div>
          </div>
        </div>

        <h2 className="mt-2 font-display text-2xl sm:text-[26px] font-black tracking-tight text-white drop-shadow-xs">
          {title}
        </h2>
        <p className="mt-1 text-xs font-semibold text-white/85">
          Catatan keuanganmu sudah tersimpan aman
        </p>
      </div>

      {/* Center: Floating Capybara Mascot with Smooth Spring-In + Gentle Breath Motion */}
      <div className="relative z-10 my-1 flex items-center justify-center">
        <div className="pointer-events-none absolute h-36 w-36 rounded-full bg-[#FDD231]/20 blur-2xl" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/mascots/capy-wallet-float.png"
          alt="Maskot Melodi Kapibara"
          draggable={false}
          className="capy-motion relative h-40 w-auto sm:h-48 object-contain drop-shadow-[0_18px_28px_rgba(0,0,0,0.22)] select-none"
        />
      </div>

      {/* Bottom Section: Clean White Summary Card + Solid White Pill Selesai Button */}
      <div className="pay-card-up relative z-10 w-full max-w-sm space-y-4">
        <div className="w-full rounded-[26px] bg-white p-5 sm:p-6 text-left shadow-[0_14px_34px_rgba(0,0,0,0.14)]">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E3F9EE] text-[#10A352]">
              <Wallet size={19} strokeWidth={2.3} />
            </div>
            <span className="text-sm font-semibold text-[#7A869A]">
              {type === "income" ? "Dana Masuk" : "Total Tercatat"}
            </span>
          </div>

          <p className="mt-2.5 font-display text-[32px] sm:text-4xl font-black leading-none tracking-tight text-[#102027] tabular-nums">
            {type === "income" ? "+" : "-"}
            {formatIDR(amount)}
          </p>

          <div className="my-4 h-px w-full bg-[#ECEFF1]" />

          <div className="flex items-center justify-between gap-3 text-sm">
            <div className="flex items-center gap-2 text-[#7A869A] shrink-0">
              <List size={16} strokeWidth={2.2} />
              <span className="font-medium">Keterangan</span>
            </div>
            <span className="font-extrabold text-[#102027] truncate text-right">
              {description || "-"}
            </span>
          </div>

          {voucherSaved && voucherSaved > 0 ? (
            <div className="mt-2.5 flex items-center justify-between gap-3 text-xs">
              <span className="font-medium text-[#7A869A]">Hemat Voucher</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF4CC] px-2.5 py-0.5 text-[11px] font-extrabold text-[#A16207]">
                <Sparkles size={11} />
                {formatIDR(voucherSaved)}
              </span>
            </div>
          ) : null}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full rounded-full bg-white py-4 px-6 font-display text-base font-extrabold text-[#102027] shadow-[0_10px_24px_rgba(0,0,0,0.12)] transition hover:bg-[#F7F9FA] active:scale-[0.98]"
        >
          Selesai
        </button>
      </div>
    </div>
  );
}

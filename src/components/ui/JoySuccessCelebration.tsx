"use client";

import React, { useEffect, useRef } from "react";
import { Check, List, Sparkles, Wallet, X } from "lucide-react";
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

// Yellow, Red, Blue, and White geometric confetti palette
const CONFETTI_COLORS = ["#FDD231", "#FF4D5A", "#3B82F6", "#FFFFFF"];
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

    // Full-screen burst from top-center + upper spread
    for (let i = 0; i < 110; i += 1) {
      const fromCenter = i < 70;
      const startX = fromCenter
        ? vw * 0.5 + (Math.random() - 0.5) * vw * 0.22
        : Math.random() * vw;
      const startY = fromCenter
        ? vh * 0.22 + (Math.random() - 0.5) * 40
        : -10 - Math.random() * 80;

      const angle = fromCenter
        ? -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.45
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
    const DURATION_MS = 2400; // ~2.4 seconds total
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
        p.vy += 0.2; // gentle gravity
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
      {/* Clean Emerald Sunburst Radial Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: `
            radial-gradient(circle at 50% 44%, rgba(74, 232, 133, 0.35) 0%, rgba(19, 173, 80, 0) 62%),
            repeating-conic-gradient(
              from 0deg at 50% 44%,
              rgba(255, 255, 255, 0.09) 0deg 10deg,
              transparent 10deg 22.5deg
            )
          `,
        }}
      />

      {/* Full-Screen Canvas Confetti Layer (top-most, non-blocking) */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 z-[130] h-screen w-screen"
      />

      {/* Top-Left Transparent Dark Close Button */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Tutup"
        className="absolute left-5 top-5 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-black/15 text-white backdrop-blur-xs transition hover:bg-black/25 active:scale-95"
      >
        <X size={20} strokeWidth={2.6} />
      </button>

      {/* Top Yellow Checkmark Badge + Title */}
      <div className="relative z-10 mt-8 flex flex-col items-center text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#FDD231] text-[#1A2E25] shadow-[0_10px_28px_rgba(253,210,49,0.4)]">
          <Check size={32} strokeWidth={3.6} />
        </div>
        <h2 className="mt-4 font-display text-2xl sm:text-[26px] font-black tracking-tight text-white drop-shadow-xs">
          {title}
        </h2>
      </div>

      {/* Floating Capybara-in-Yellow-Wallet Mascot (Larger + Lively Pop & Sway Motion) */}
      <div className="relative z-10 my-1 flex items-center justify-center">
        <style>{`
          @keyframes joyCapyPop {
            0% { opacity: 0; transform: scale(0.55) translateY(28px) rotate(-8deg); }
            65% { opacity: 1; transform: scale(1.08) translateY(-6px) rotate(4deg); }
            85% { transform: scale(0.97) translateY(2px) rotate(-2deg); }
            100% { opacity: 1; transform: scale(1) translateY(0) rotate(0deg); }
          }
          @keyframes joyCapySway {
            0%, 100% { transform: translateY(0px) rotate(-2.5deg) scale(1); }
            25% { transform: translateY(-7px) rotate(3deg) scale(1.03, 0.98); }
            50% { transform: translateY(-2px) rotate(-1.5deg) scale(0.99, 1.02); }
            75% { transform: translateY(-6px) rotate(2.5deg) scale(1.02, 0.99); }
          }
          .joy-capy-alive {
            animation:
              joyCapyPop 0.62s cubic-bezier(0.22, 1.28, 0.36, 1) forwards,
              joyCapySway 3.4s ease-in-out 0.62s infinite;
          }
          @media (prefers-reduced-motion: reduce) {
            .joy-capy-alive { animation: none; }
          }
        `}</style>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/mascots/capy-wallet-float.png"
          alt="Maskot Melodi Kapibara"
          draggable={false}
          className="joy-capy-alive h-56 w-auto sm:h-64 object-contain drop-shadow-[0_18px_28px_rgba(0,0,0,0.2)] select-none"
        />
      </div>

      {/* Bottom Section: Clean White Summary Card + Solid White Pill Selesai Button */}
      <div className="relative z-10 w-full max-w-sm space-y-4">
        <div className="w-full rounded-[26px] bg-white p-5 sm:p-6 text-left shadow-[0_14px_34px_rgba(0,0,0,0.14)]">
          {/* Top Row: Mint Wallet Badge + Total Tercatat */}
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E3F9EE] text-[#10A352]">
              <Wallet size={19} strokeWidth={2.3} />
            </div>
            <span className="text-sm font-semibold text-[#7A869A]">
              {type === "income" ? "Dana Masuk" : "Total Tercatat"}
            </span>
          </div>

          {/* Large Bold Dark Amount */}
          <p className="mt-2.5 font-display text-[32px] sm:text-4xl font-black leading-none tracking-tight text-[#102027] tabular-nums">
            {type === "income" ? "+" : "-"}
            {formatIDR(amount)}
          </p>

          {/* Thin Light-Gray Divider */}
          <div className="my-4 h-px w-full bg-[#ECEFF1]" />

          {/* Bottom Row: List Icon + Keterangan | Dynamic Description */}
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

        {/* Bottom Solid White Pill Button */}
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

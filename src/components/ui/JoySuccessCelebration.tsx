"use client";

import React, { useEffect, useRef } from "react";
import { Check, Sparkles } from "lucide-react";
import { format } from "date-fns";
import { formatIDR } from "@/utils/currency";

interface JoySuccessCelebrationProps {
  isOpen: boolean;
  title?: string;
  amount: number;
  type: "income" | "expense";
  description: string;
  voucherSaved?: number;
  onClose: () => void;
}

interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  color: string;
  rotation: number;
  vRot: number;
  opacity: number;
}

const CONFETTI_COLORS = [
  "#00AA13",
  "#22C55E",
  "#F6C945",
  "#FF2B7A",
  "#3B82F6",
  "#A97BFF",
  "#FF8A00",
];

export function JoySuccessCelebration({
  isOpen,
  title = "Transaksi Berhasil!",
  amount,
  type,
  description,
  voucherSaved,
  onClose,
}: JoySuccessCelebrationProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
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

    const particles: ConfettiParticle[] = [];
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight * 0.28;

    for (let i = 0; i < 85; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 9;
      particles.push({
        x: cx + (Math.random() - 0.5) * 40,
        y: cy + (Math.random() - 0.5) * 20,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4,
        w: 6 + Math.random() * 6,
        h: 4 + Math.random() * 5,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        rotation: Math.random() * 360,
        vRot: (Math.random() - 0.5) * 12,
        opacity: 1,
      });
    }

    let rafId = 0;
    const animate = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      let alive = false;
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.22; // gravity
        p.vx *= 0.99;
        p.rotation += p.vRot;
        if (p.y > window.innerHeight * 0.72) {
          p.opacity = Math.max(0, p.opacity - 0.025);
        }
        if (p.opacity > 0 && p.y < window.innerHeight + 40) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = p.opacity;
          ctx.translate(p.x, p.y);
          ctx.rotate((p.rotation * Math.PI) / 180);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.restore();
        }
      }
      if (alive) {
        rafId = requestAnimationFrame(animate);
      }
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
      className="fixed inset-0 z-[120] flex flex-col items-center justify-between bg-[radial-gradient(circle_at_center,#1FAF54_0%,#169E49_58%,#107D39_100%)] px-6 py-10 sm:py-14 text-white select-none animate-in fade-in duration-200"
    >
      {/* 60fps Canvas Confetti Layer */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 z-20 h-full w-full"
      />

      {/* Top Golden Checkmark + Title */}
      <div className="relative z-10 flex flex-col items-center text-center space-y-3 mt-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#F6C945] text-[#1A1A22] shadow-[0_12px_28px_rgba(246,201,69,0.45)] animate-in zoom-in-75 duration-300">
          <Check size={34} strokeWidth={3.2} />
        </div>
        <h2 className="font-display text-2xl font-black tracking-tight">
          {title}
        </h2>
        <p className="text-xs font-semibold text-white/80">
          {format(new Date(), "dd MMM yyyy • HH:mm")}
        </p>
      </div>

      {/* Center Generated Cute Wallet Character + Amount */}
      <div className="relative z-10 flex flex-col items-center text-center space-y-4">
        <div className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/mascots/melodi-joy-celebrate.jpg"
            alt="Struk Berhasil Dicatat"
            draggable={false}
            className="h-44 w-44 sm:h-52 sm:w-52 rounded-full object-cover shadow-[0_16px_36px_rgba(0,0,0,0.2)] animate-capy-bounce select-none"
          />
        </div>

        <div className="space-y-1">
          <p className="font-display text-4xl sm:text-5xl font-black tabular-nums tracking-tight">
            {type === "income" ? "+" : "-"}
            {formatIDR(amount)}
          </p>
          <p className="text-sm font-bold text-white/90 truncate max-w-[280px]">
            {description}
          </p>
          {voucherSaved && voucherSaved > 0 ? (
            <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-white/20 px-3.5 py-1 text-xs font-extrabold text-[#FFE066]">
              <Sparkles size={12} />
              Hemat voucher {formatIDR(voucherSaved)}
            </span>
          ) : null}
        </div>
      </div>

      {/* Bottom Selesai Button */}
      <div className="relative z-10 w-full max-w-sm">
        <button
          type="button"
          onClick={onClose}
          className="w-full rounded-full bg-white py-3.5 px-6 font-display text-sm font-black text-[#107D39] shadow-[0_10px_24px_rgba(0,0,0,0.18)] transition hover:bg-[#F7F5F2] active:scale-[0.98]"
        >
          Selesai
        </button>
      </div>
    </div>
  );
}

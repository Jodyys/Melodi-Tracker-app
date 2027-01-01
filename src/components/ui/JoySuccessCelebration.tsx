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
      className="fixed inset-0 z-[120] flex flex-col items-center justify-between bg-[radial-gradient(ellipse_at_top,#1BB556_0%,#118A40_52%,#0A5A2A_100%)] px-6 py-10 sm:py-14 text-white select-none animate-in fade-in duration-200"
    >
      {/* 60fps Canvas Confetti Layer */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 z-20 h-full w-full"
      />

      {/* Top Golden Checkmark + Premium Title */}
      <div className="relative z-10 flex flex-col items-center text-center space-y-2.5 mt-2">
        <div className="relative flex items-center justify-center">
          <span className="absolute h-20 w-20 rounded-full bg-[#F6C945]/25 animate-ping" />
          <div className="relative flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[#FFE066] to-[#F5B82E] text-[#1A1A22] shadow-[0_10px_28px_rgba(246,201,69,0.5)]">
            <Check size={28} strokeWidth={3.4} />
          </div>
        </div>
        <h2 className="font-display text-xl sm:text-2xl font-black tracking-tight">
          {title}
        </h2>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-0.5 text-[11px] font-bold text-white/90 backdrop-blur-sm">
          {format(new Date(), "dd MMM yyyy • HH:mm")}
        </span>
      </div>

      {/* Center Mascot + Frosted Glass Premium Receipt Card */}
      <div className="relative z-10 w-full max-w-sm flex flex-col items-center space-y-4">
        <div className="relative flex items-center justify-center">
          <div className="absolute h-44 w-44 rounded-full bg-[#F6C945]/20 blur-2xl" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/mascots/melodi-joy-celebrate.jpg"
            alt="Melodi Berhasil"
            draggable={false}
            className="relative h-36 w-36 sm:h-40 sm:w-40 rounded-full object-cover ring-4 ring-[#F6C945]/70 shadow-[0_18px_40px_rgba(0,0,0,0.28)] animate-capy-bounce select-none"
          />
        </div>

        <div className="w-full rounded-[28px] bg-white/14 backdrop-blur-md border border-white/25 p-5 text-center shadow-[0_16px_40px_rgba(0,0,0,0.18)] space-y-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-white/75">
              {type === "income" ? "Dana Masuk" : "Total Tercatat"}
            </p>
            <p className="mt-1 font-display text-3xl sm:text-4xl font-black tabular-nums tracking-tight text-white">
              {type === "income" ? "+" : "-"}
              {formatIDR(amount)}
            </p>
          </div>

          <div className="h-px w-full bg-white/15" />

          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-white/75">Keterangan</span>
            <span className="font-extrabold text-white truncate max-w-[190px]">
              {description}
            </span>
          </div>

          {voucherSaved && voucherSaved > 0 ? (
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-white/75">Hemat Voucher</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#F6C945] px-2.5 py-0.5 text-[11px] font-black text-[#1A1A22]">
                <Sparkles size={11} />
                {formatIDR(voucherSaved)}
              </span>
            </div>
          ) : null}
        </div>
      </div>

      {/* Bottom Selesai Pill */}
      <div className="relative z-10 w-full max-w-sm">
        <button
          type="button"
          onClick={onClose}
          className="w-full rounded-full bg-white py-3.5 px-6 font-display text-sm font-black text-[#0A5A2A] shadow-[0_12px_28px_rgba(0,0,0,0.22)] transition hover:bg-[#F7F5F2] active:scale-[0.98]"
        >
          Selesai
        </button>
      </div>
    </div>
  );
}

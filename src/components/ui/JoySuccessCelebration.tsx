"use client";

import React, { useEffect, useRef } from "react";
import { Check, CheckCircle2, Sparkles } from "lucide-react";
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
      className="fixed inset-0 z-[120] flex flex-col items-center justify-between bg-gradient-to-b from-[#E9F9EE] via-white to-white px-6 py-10 sm:py-14 text-[#111827] select-none animate-in fade-in duration-200"
    >
      {/* 60fps Canvas Confetti Layer */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 z-20 h-full w-full"
      />

      {/* Top Spacer */}
      <div />

      {/* Center Gojek/GoPay-Style Receipt Card */}
      <div className="relative z-10 w-full max-w-sm flex flex-col items-center text-center space-y-5">
        {/* Animated Emerald Check Circle with Pulse Ring */}
        <div className="relative flex items-center justify-center">
          <span className="absolute h-24 w-24 rounded-full bg-[#00AA13]/15 animate-ping" />
          <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-[#00AA13] text-white shadow-[0_12px_30px_rgba(0,170,19,0.35)] animate-in zoom-in-75 duration-300">
            <Check size={40} strokeWidth={3.2} />
          </div>
        </div>

        <div className="space-y-1">
          <h2 className="font-display text-2xl font-black tracking-tight text-[#111827]">
            {title}
          </h2>
          <p className="text-xs font-semibold text-[#6B7280]">
            {format(new Date(), "dd MMM yyyy • HH:mm")}
          </p>
        </div>

        {/* Big Bold Amount */}
        <p className="font-display text-4xl font-black tabular-nums tracking-tight text-[#111827]">
          {type === "income" ? "+" : "-"}
          {formatIDR(amount)}
        </p>

        {/* Clean Digital Receipt Summary Card */}
        <div className="w-full rounded-3xl border border-black/8 bg-[#F9FAFB] p-4 text-left space-y-2.5 shadow-sm">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[#6B7280]">Status</span>
            <span className="inline-flex items-center gap-1 font-extrabold text-[#00AA13]">
              <CheckCircle2 size={14} />
              Berhasil Dicatat
            </span>
          </div>
          <div className="flex items-center justify-between gap-3 text-xs border-t border-black/5 pt-2.5">
            <span className="font-semibold text-[#6B7280] shrink-0">Keterangan</span>
            <span className="font-extrabold text-[#111827] truncate text-right">
              {description}
            </span>
          </div>
          <div className="flex items-center justify-between text-xs border-t border-black/5 pt-2.5">
            <span className="font-semibold text-[#6B7280]">Jenis</span>
            <span className="font-extrabold text-[#111827]">
              {type === "income" ? "Pemasukan" : "Pengeluaran"}
            </span>
          </div>
          {voucherSaved && voucherSaved > 0 ? (
            <div className="flex items-center justify-between text-xs border-t border-black/5 pt-2.5">
              <span className="font-semibold text-[#6B7280]">Hemat Voucher</span>
              <span className="inline-flex items-center gap-1 font-extrabold text-[#00AA13]">
                <Sparkles size={12} />
                {formatIDR(voucherSaved)}
              </span>
            </div>
          ) : null}
        </div>
      </div>

      {/* Bottom Selesai Button */}
      <div className="relative z-10 w-full max-w-sm">
        <button
          type="button"
          onClick={onClose}
          className="w-full rounded-full bg-[#00AA13] py-3.5 px-6 font-display text-sm font-black text-white shadow-[0_10px_24px_rgba(0,170,19,0.3)] transition hover:bg-[#009410] active:scale-[0.98]"
        >
          Selesai
        </button>
      </div>
    </div>
  );
}

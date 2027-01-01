"use client";

import React, { useEffect } from "react";
import { Check, X } from "lucide-react";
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

const CONFETTI_DOTS = [
  { top: "12%", left: "14%", color: "#F6C945", size: "h-2.5 w-4 rotate-12" },
  { top: "18%", left: "82%", color: "#FF6B6B", size: "h-2.5 w-2.5 rounded-full" },
  { top: "26%", left: "24%", color: "#60A5FA", size: "h-2 w-4 -rotate-45" },
  { top: "22%", left: "70%", color: "#F6C945", size: "h-3 w-2 rotate-45" },
  { top: "38%", left: "10%", color: "#FFFFFF", size: "h-2 w-2 rounded-full" },
  { top: "42%", left: "88%", color: "#F6C945", size: "h-2.5 w-4 -rotate-12" },
  { top: "64%", left: "16%", color: "#A78BFA", size: "h-2.5 w-2.5 rounded-full" },
  { top: "68%", left: "80%", color: "#FF6B6B", size: "h-2 w-4 rotate-45" },
  { top: "78%", left: "28%", color: "#F6C945", size: "h-2 w-3 -rotate-12" },
  { top: "75%", left: "68%", color: "#60A5FA", size: "h-2.5 w-2.5 rounded-full" },
];

export function JoySuccessCelebration({
  isOpen,
  title = "Transaksi Berhasil Dicatat",
  amount,
  type,
  description,
  voucherSaved,
  onClose,
}: JoySuccessCelebrationProps) {
  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(onClose, 3200);
    return () => clearTimeout(timer);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[120] flex flex-col items-center justify-center bg-[radial-gradient(circle_at_center,#25B95C_0%,#1B9E4B_55%,#127837_100%)] p-6 text-white select-none animate-in fade-in duration-200"
    >
      {/* Confetti accents */}
      {CONFETTI_DOTS.map((dot, idx) => (
        <span
          key={idx}
          aria-hidden="true"
          style={{
            top: dot.top,
            left: dot.left,
            backgroundColor: dot.color,
          }}
          className={`pointer-events-none absolute opacity-90 animate-bounce ${dot.size}`}
        />
      ))}

      {/* Close Button */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Tutup"
        className="absolute top-5 left-5 flex h-10 w-10 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-sm hover:bg-white/30 transition"
      >
        <X size={20} />
      </button>

      {/* Main Content */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative z-10 flex flex-col items-center text-center max-w-xs space-y-5"
      >
        {/* Golden Checkmark Circle */}
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#F6C945] text-[#1A1A22] shadow-[0_10px_28px_rgba(246,201,69,0.45)] animate-in zoom-in-75 duration-300">
          <Check size={32} strokeWidth={3.2} />
        </div>

        <h2 className="font-display text-xl sm:text-2xl font-black tracking-tight">
          {title}
        </h2>

        {/* Bouncing Capybara Mascot */}
        <div className="py-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/mascots/capy-boba-sip.png"
            alt="Melodi Success"
            draggable={false}
            className="h-32 w-32 sm:h-36 sm:w-36 object-contain drop-shadow-[0_14px_24px_rgba(0,0,0,0.22)] animate-capy-bounce"
          />
        </div>

        {/* Amount & Description */}
        <div className="space-y-1">
          <p className="font-display text-3xl sm:text-4xl font-black tabular-nums tracking-tight">
            {type === "income" ? "+" : "-"}
            {formatIDR(amount)}
          </p>
          <p className="text-sm font-bold text-white/90 truncate max-w-[260px]">
            {description}
          </p>
          {voucherSaved && voucherSaved > 0 ? (
            <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-white/20 px-3 py-1 text-xs font-extrabold text-[#FFE066]">
              🎉 Hemat voucher {formatIDR(voucherSaved)}
            </span>
          ) : null}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-2 rounded-full bg-white/20 px-6 py-2 text-xs font-extrabold text-white backdrop-blur-sm hover:bg-white/30 transition"
        >
          Tap untuk lanjut
        </button>
      </div>
    </div>
  );
}

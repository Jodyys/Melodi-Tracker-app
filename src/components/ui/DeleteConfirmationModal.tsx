"use client";

import React from "react";
import { AlertTriangle, Trash2, X } from "lucide-react";
import { CapyMiniIcon } from "@/components/ui/BrandLogo";

interface DeleteConfirmationModalProps {
  isOpen: boolean;
  title?: string;
  description?: string;
  itemDetails?: {
    label?: string;
    amount?: string;
    payer?: string;
  };
  confirmLabel?: string;
  cancelLabel?: string;
  isDeleting?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function DeleteConfirmationModal({
  isOpen,
  title = "Hapus Transaksi?",
  description = "Transaksi ini akan dihapus dari catatan keuangan berdua dan tidak bisa dikembalikan.",
  itemDetails,
  confirmLabel = "Ya, Hapus Transaksi",
  cancelLabel = "Batal",
  isDeleting = false,
  onConfirm,
  onCancel,
}: DeleteConfirmationModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-d2-dark/65 p-3.5 sm:p-4">
      <div
        className="w-full max-w-sm sm:max-w-md rounded-3xl border-[2.5px] border-d2-dark bg-[#FFFDF7] p-4 sm:p-6 shadow-neo-lg space-y-3.5 sm:space-y-4"
        role="dialog"
        aria-modal="true"
      >
        {/* Header with Capy Sticker & Close */}
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
            <div className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-2xl border-2 border-d2-dark bg-[#FFEAEA] text-[#D9383A] shadow-neo-sm shrink-0">
              <Trash2 size={20} strokeWidth={2.5} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h3 className="font-display text-base sm:text-lg font-black text-d2-dark leading-tight">
                  {title}
                </h3>
                <span className="shrink-0">
                  <CapyMiniIcon variant="frog" size={18} />
                </span>
              </div>
              <p className="text-[11px] sm:text-xs font-bold text-d2-muted">
                Konfirmasi Keuangan Pasangan
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={isDeleting}
            aria-label="Tutup"
            className="flex h-8 w-8 items-center justify-center rounded-xl border-2 border-d2-dark bg-d2-cream text-d2-dark hover:bg-d2-butter transition shrink-0"
          >
            <X size={15} />
          </button>
        </div>

        {/* Description */}
        <p className="text-xs sm:text-sm font-semibold text-d2-dark/85 leading-relaxed">
          {description}
        </p>

        {/* Optional Item Detail Card */}
        {itemDetails && (
          <div className="rounded-2xl border-2 border-d2-dark bg-d2-butter-light p-3 space-y-1">
            {itemDetails.label && (
              <p className="font-display text-xs sm:text-sm font-black text-d2-dark truncate">
                {itemDetails.label}
              </p>
            )}
            <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] sm:text-xs font-bold">
              {itemDetails.payer && (
                <span className="text-d2-muted">
                  Dibayar: <strong className="text-d2-dark">{itemDetails.payer}</strong>
                </span>
              )}
              {itemDetails.amount && (
                <span className="font-black text-d2-dark text-xs sm:text-sm tabular-nums">
                  {itemDetails.amount}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Action Buttons (Mobile 2-col thumb-friendly, Desktop right-aligned) */}
        <div className="grid grid-cols-2 sm:flex sm:items-center sm:justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onCancel}
            disabled={isDeleting}
            className="flex items-center justify-center rounded-xl border-2 border-d2-dark bg-white px-3.5 py-2.5 text-xs sm:text-sm font-extrabold text-d2-dark shadow-neo-sm active:scale-95 transition-transform duration-75 disabled:opacity-50 whitespace-nowrap"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-d2-dark bg-[#FF4D4D] px-3.5 py-2.5 text-xs sm:text-sm font-black text-white shadow-neo-sm active:scale-95 transition-transform duration-75 disabled:opacity-50 whitespace-nowrap"
          >
            <Trash2 size={14} strokeWidth={2.5} className="shrink-0" />
            <span className="truncate">{isDeleting ? "Menghapus..." : confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
}


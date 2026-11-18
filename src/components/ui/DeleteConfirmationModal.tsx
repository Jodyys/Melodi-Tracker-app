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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-d2-dark/65 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div
        className="w-full max-w-md rounded-3xl border-[2.5px] border-d2-dark bg-[#FFFDF7] p-5 sm:p-6 shadow-neo-lg space-y-4 animate-in zoom-in-95 duration-150"
        role="dialog"
        aria-modal="true"
      >
        {/* Header with Capy Sticker & Close */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-d2-dark bg-[#FFEAEA] text-[#D9383A] shadow-neo-sm shrink-0">
              <Trash2 size={24} strokeWidth={2.5} />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="font-display text-lg font-black text-d2-dark">
                  {title}
                </h3>
                <CapyMiniIcon variant="frog" size={20} />
              </div>
              <p className="text-xs font-bold text-d2-muted">
                Konfirmasi Keuangan Pasangan
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={isDeleting}
            aria-label="Tutup"
            className="flex h-8 w-8 items-center justify-center rounded-xl border-2 border-d2-dark bg-d2-cream text-d2-dark hover:bg-d2-butter transition"
          >
            <X size={16} />
          </button>
        </div>

        {/* Description */}
        <p className="text-xs sm:text-sm font-semibold text-d2-dark/85 leading-relaxed">
          {description}
        </p>

        {/* Optional Item Detail Card */}
        {itemDetails && (
          <div className="rounded-2xl border-2 border-d2-dark bg-d2-butter-light p-3.5 space-y-1">
            {itemDetails.label && (
              <p className="font-display text-sm font-black text-d2-dark truncate">
                {itemDetails.label}
              </p>
            )}
            <div className="flex items-center justify-between text-xs font-bold">
              {itemDetails.payer && (
                <span className="text-d2-muted">
                  Dibayar: <strong className="text-d2-dark">{itemDetails.payer}</strong>
                </span>
              )}
              {itemDetails.amount && (
                <span className="font-black text-d2-dark text-sm">
                  {itemDetails.amount}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={isDeleting}
            className="rounded-xl border-2 border-d2-dark bg-white px-4 py-2.5 text-xs sm:text-sm font-extrabold text-d2-dark shadow-neo-sm hover:bg-d2-cream transition disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="inline-flex items-center gap-1.5 rounded-xl border-2 border-d2-dark bg-[#FF4D4D] px-4 py-2.5 text-xs sm:text-sm font-black text-white shadow-neo-sm hover:bg-[#E03A3A] transition disabled:opacity-50"
          >
            <Trash2 size={16} strokeWidth={2.5} />
            <span>{isDeleting ? "Menghapus..." : confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
}


"use client";

import React, { useState } from "react";
import {
  Plus,
  X,
  Pencil,
  Trash2,
  Check,
  Sparkles,
  AlertTriangle,
} from "lucide-react";
import { Category, TransactionType } from "@/types/database";
import {
  CategoryIcon,
  CAPY_CATEGORY_STICKERS,
} from "@/components/ui/CategoryIcon";
import { useCoupleWorkspace } from "@/hooks/useCoupleWorkspace";
import { cn } from "@/utils/cn";

const COLOR_PALETTE = [
  "#F47A75", // Coral Red
  "#5CE18B", // Mint Green
  "#FFE46B", // Warm Butter Yellow
  "#DFC5FE", // Soft Lavender
  "#FFADCC", // Kawaii Pink
  "#A3D8FF", // Baby Blue
  "#FFB38A", // Pastel Orange
  "#E6F377", // Lime Yellow
  "#8CE99A", // Sage Green
  "#FCF7E8", // Cream
];

interface CategoryManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultType?: TransactionType;
  onCategoryCreated?: (category: Category) => void;
}

type ConfirmModalState =
  | {
      type: "add";
      name: string;
      categoryType: TransactionType;
      icon: string;
      color: string;
    }
  | {
      type: "edit";
      categoryId: string;
      name: string;
      categoryType: TransactionType;
      icon: string;
      color: string;
    }
  | {
      type: "delete";
      category: Category;
    }
  | null;

export function CategoryManagerModal({
  isOpen,
  onClose,
  defaultType = "expense",
  onCategoryCreated,
}: CategoryManagerModalProps) {
  const { categories, addCategory, editCategory, removeCategory } =
    useCoupleWorkspace();

  const [activeTab, setActiveTab] = useState<TransactionType>(defaultType);
  const [isAdding, setIsAdding] = useState(false);
  const [editingCatId, setEditingCatId] = useState<string | null>(null);

  // Form State
  const [catName, setCatName] = useState("");
  const [catIcon, setCatIcon] = useState("capy:watermelon");
  const [catColor, setCatColor] = useState("#F47A75");

  // Confirmation Modal State (for all 3: Add, Edit, Delete)
  const [confirmModal, setConfirmModal] = useState<ConfirmModalState>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  if (!isOpen) return null;

  const filteredCategories = categories.filter((c) => c.type === activeTab);

  const startCreate = () => {
    setEditingCatId(null);
    setCatName("");
    setCatIcon(activeTab === "expense" ? "capy:watermelon" : "capy:elvis");
    setCatColor(activeTab === "expense" ? "#F47A75" : "#5CE18B");
    setIsAdding(true);
  };

  const startEdit = (cat: Category) => {
    setIsAdding(false);
    setEditingCatId(cat.id);
    setCatName(cat.name);
    setCatIcon(cat.icon || "capy:watermelon");
    setCatColor(cat.color || "#DFC5FE");
  };

  const cancelForm = () => {
    setIsAdding(false);
    setEditingCatId(null);
    setCatName("");
  };

  // 1. Trigger Add Confirmation
  const promptAdd = (e?: React.SyntheticEvent) => {
    e?.preventDefault?.();
    if (!catName.trim()) return;
    setActionError(null);
    setConfirmModal({
      type: "add",
      name: catName.trim(),
      categoryType: activeTab,
      icon: catIcon,
      color: catColor,
    });
  };

  // 2. Trigger Edit Confirmation
  const promptEdit = (e?: React.SyntheticEvent) => {
    e?.preventDefault?.();
    if (!catName.trim() || !editingCatId) return;
    setActionError(null);
    setConfirmModal({
      type: "edit",
      categoryId: editingCatId,
      name: catName.trim(),
      categoryType: activeTab,
      icon: catIcon,
      color: catColor,
    });
  };

  // 3. Trigger Delete Confirmation
  const promptDelete = (cat: Category) => {
    setActionError(null);
    setConfirmModal({
      type: "delete",
      category: cat,
    });
  };

  // Execute Confirmed Action
  const handleExecuteConfirmedAction = async () => {
    if (!confirmModal) return;
    setIsProcessing(true);
    setActionError(null);

    try {
      if (confirmModal.type === "add") {
        const created = await addCategory({
          name: confirmModal.name,
          type: confirmModal.categoryType,
          icon: confirmModal.icon,
          color: confirmModal.color,
        });
        if (created) {
          onCategoryCreated?.(created);
        }
        cancelForm();
      } else if (confirmModal.type === "edit") {
        await editCategory(confirmModal.categoryId, {
          name: confirmModal.name,
          type: confirmModal.categoryType,
          icon: confirmModal.icon,
          color: confirmModal.color,
        });
        cancelForm();
      } else if (confirmModal.type === "delete") {
        await removeCategory(confirmModal.category.id);
        if (editingCatId === confirmModal.category.id) {
          cancelForm();
        }
      }
      setConfirmModal(null);
    } catch (err) {
      console.error("Category action error:", err);
      setActionError(err instanceof Error ? err.message : "Terjadi kesalahan saat memproses kategori.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-d2-dark/60 backdrop-blur-sm animate-in fade-in duration-200">
        <div className="relative w-full max-w-2xl max-h-[90vh] flex flex-col rounded-3xl border-[3px] border-d2-dark bg-[#FCF7E8] shadow-neo-lg overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between border-b-[2.5px] border-d2-dark bg-d2-cream p-4 sm:p-5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl border-2 border-d2-dark bg-d2-butter shadow-neo-sm p-1">{/* eslint-disable-next-line @next/next/no-img-element */}<img src="/mascots/category-manager-capy.png" alt="" className="h-full w-full object-contain" /></span>
              <div>
                <h2 className="font-display text-lg sm:text-xl font-black text-d2-dark leading-tight">
                  Kelola Kategori Cuan
                </h2>
                <p className="text-xs font-bold text-d2-muted">
                  Tambah, ubah stiker Capybara, atau hapus kategori
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-d2-dark bg-white text-d2-dark shadow-neo-sm hover:bg-d2-coral-light active:translate-y-0.5 transition"
            >
              <X size={18} strokeWidth={2.8} />
            </button>
          </div>

          {/* Type Switcher Tabs (Pengeluaran vs Pemasukan) */}
          <div className="px-4 sm:px-6 pt-4 pb-2 flex items-center justify-between gap-3 border-b border-d2-dark/15 bg-white">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setActiveTab("expense");
                  cancelForm();
                }}
                className={cn(
                  "rounded-xl border-2 border-d2-dark px-3.5 py-1.5 text-xs font-black shadow-neo-sm transition active:translate-y-0.5",
                  activeTab === "expense"
                    ? "bg-d2-coral-card text-d2-dark"
                    : "bg-white text-d2-muted hover:text-d2-dark"
                )}
              >
                💸 Pengeluaran ({categories.filter((c) => c.type === "expense").length})
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab("income");
                  cancelForm();
                }}
                className={cn(
                  "rounded-xl border-2 border-d2-dark px-3.5 py-1.5 text-xs font-black shadow-neo-sm transition active:translate-y-0.5",
                  activeTab === "income"
                    ? "bg-d2-mint text-d2-dark"
                    : "bg-white text-d2-muted hover:text-d2-dark"
                )}
              >
                💰 Pemasukan ({categories.filter((c) => c.type === "income").length})
              </button>
            </div>

            {!isAdding && !editingCatId && (
              <button
                type="button"
                onClick={startCreate}
                className="inline-flex items-center gap-1.5 rounded-xl border-2 border-d2-dark bg-d2-butter px-3 py-1.5 text-xs font-black text-d2-dark shadow-neo-sm hover:bg-d2-butter-warm active:translate-y-0.5 transition"
              >
                <Plus size={14} strokeWidth={3} />
                <span>Tambah Kategori</span>
              </button>
            )}
          </div>

          {/* Scrollable Content Body */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
            {/* Form Editor (Add or Edit) */}
            {(isAdding || editingCatId) && (
              <div
                className="rounded-2xl border-[2.5px] border-d2-dark bg-white p-4 sm:p-5 shadow-neo space-y-4 animate-in fade-in slide-in-from-top-2"
              >
                <div className="flex items-center justify-between border-b border-d2-dark/15 pb-2">
                  <div className="flex items-center gap-2">
                    <Sparkles size={16} className="text-d2-coral" />
                    <span className="font-display text-sm font-black text-d2-dark">
                      {editingCatId ? "Edit Kategori" : "Buat Kategori Baru"}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={cancelForm}
                    className="text-xs font-extrabold text-d2-muted hover:text-d2-dark underline"
                  >
                    Batal
                  </button>
                </div>

                {/* Name Input */}
                <div>
                  <label className="block text-xs font-black uppercase tracking-wider text-d2-muted mb-1">
                    Nama Kategori
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Skincare & Bodycare, Kopi & Nongkrong..."
                    value={catName}
                    onChange={(e) => setCatName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        if (catName.trim()) {
                          if (editingCatId) promptEdit();
                          else promptAdd();
                        }
                      }
                    }}
                    className="w-full rounded-xl border-2 border-d2-dark bg-[#FCF7E8] px-3.5 py-2.5 text-sm font-extrabold text-d2-dark focus:outline-none focus:bg-white"
                  />
                </div>

                {/* Capy Sticker Picker */}
                <div>
                  <label className="block text-xs font-black uppercase tracking-wider text-d2-muted mb-1.5">
                    Pilih Stiker Capybara ({CAPY_CATEGORY_STICKERS.length} Pilihan)
                  </label>
                  <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 max-h-48 overflow-y-auto p-2 rounded-xl border-2 border-d2-dark/20 bg-d2-cream">
                    {CAPY_CATEGORY_STICKERS.map((sticker) => {
                      const isSelected = catIcon === sticker.id;
                      return (
                        <button
                          key={sticker.id}
                          type="button"
                          onClick={() => setCatIcon(sticker.id)}
                          title={sticker.label}
                          className={cn(
                            "flex flex-col items-center justify-center p-1.5 rounded-xl border-2 transition active:scale-95",
                            isSelected
                              ? "border-d2-dark bg-d2-butter shadow-neo-sm scale-105"
                              : "border-transparent bg-white hover:border-d2-dark/40"
                          )}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={sticker.src}
                            alt={sticker.label}
                            draggable={false}
                            className="h-10 w-10 object-contain select-none"
                          />
                          <span className="mt-1 text-[9px] font-bold text-d2-dark truncate max-w-full">
                            {sticker.label.split(" ")[0]}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Background Color Palette */}
                <div>
                  <label className="block text-xs font-black uppercase tracking-wider text-d2-muted mb-1.5">
                    Warna Latar Badge
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {COLOR_PALETTE.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => setCatColor(hex)}
                        style={{ backgroundColor: hex }}
                        className={cn(
                          "h-8 w-8 rounded-full border-2 transition",
                          catColor === hex
                            ? "border-d2-dark scale-110 shadow-neo-sm"
                            : "border-d2-dark/30 opacity-80 hover:opacity-100"
                        )}
                      />
                    ))}
                  </div>
                </div>

                {/* Live Preview & Submit */}
                <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-d2-dark/15">
                  <div className="flex items-center gap-2.5">
                    <span className="text-xs font-extrabold text-d2-muted">
                      Preview:
                    </span>
                    <div className="flex items-center gap-2 rounded-xl border-2 border-d2-dark bg-d2-cream px-3 py-1.5 shadow-neo-sm">
                      <CategoryIcon
                        iconName={catIcon}
                        categoryName={catName}
                        color={catColor}
                        size="sm"
                      />
                      <span className="text-xs font-black text-d2-dark">
                        {catName.trim() || "Nama Kategori"}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <button
                      type="button"
                      onClick={cancelForm}
                      className="flex-1 sm:flex-none rounded-xl border-2 border-d2-dark bg-white px-3.5 py-2 text-xs font-black text-d2-dark hover:bg-d2-cream"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (!catName.trim()) return;
                        if (editingCatId) promptEdit();
                        else promptAdd();
                      }}
                      disabled={!catName.trim()}
                      className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-d2-dark bg-d2-dark px-4 py-2 text-xs font-black text-white shadow-neo-sm hover:bg-neutral-800 disabled:opacity-50 active:translate-y-0.5 transition cursor-pointer"
                    >
                      <Check size={14} strokeWidth={3} />
                      <span>{editingCatId ? "Simpan Perubahan" : "Simpan Kategori"}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* List of Existing Categories */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {filteredCategories.map((cat) => {
                const isDefault = cat.is_default;
                return (
                  <div
                    key={cat.id}
                    className="flex items-center justify-between gap-2.5 rounded-2xl border-2 border-d2-dark bg-white p-3 shadow-neo-sm transition hover:-translate-y-0.5"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <CategoryIcon
                        iconName={cat.icon}
                        categoryName={cat.name}
                        color={cat.color}
                        size="md"
                      />
                      <div className="min-w-0">
                        <p className="font-display text-sm font-black text-d2-dark truncate">
                          {cat.name}
                        </p>
                        <p className="text-[10px] font-bold text-d2-muted">
                          {cat.type === "expense" ? "Pengeluaran" : "Pemasukan"}
                          {isDefault && " • Bawaan"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEdit(cat)}
                        title="Edit Kategori"
                        className="flex h-8 w-8 items-center justify-center rounded-lg border-2 border-d2-dark bg-d2-cream text-d2-dark shadow-neo-sm hover:bg-d2-butter transition active:translate-y-0.5"
                      >
                        <Pencil size={13} strokeWidth={2.5} />
                      </button>
                      <button
                        type="button"
                        onClick={() => promptDelete(cat)}
                        title="Hapus Kategori"
                        className="flex h-8 w-8 items-center justify-center rounded-lg border-2 border-d2-dark bg-d2-coral-light text-d2-dark shadow-neo-sm hover:bg-d2-coral-card transition active:translate-y-0.5"
                      >
                        <Trash2 size={13} strokeWidth={2.5} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
          UNIVERSAL CONFIRMATION MODAL (FOR ADD, EDIT, AND DELETE CATEGORY)
          ========================================================================= */}
      {confirmModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-d2-dark/70 backdrop-blur-sm p-4 animate-in fade-in duration-150">
          <div
            className="w-full max-w-md rounded-3xl border-[3px] border-d2-dark bg-[#FFFDF7] p-5 sm:p-6 shadow-neo-lg space-y-4 animate-in zoom-in-95 duration-150"
            role="dialog"
            aria-modal="true"
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    "flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-d2-dark shadow-neo-sm shrink-0",
                    confirmModal.type === "add" && "bg-d2-mint text-d2-dark",
                    confirmModal.type === "edit" && "bg-d2-butter text-d2-dark",
                    confirmModal.type === "delete" && "bg-[#FFEAEA] text-[#D9383A]"
                  )}
                >
                  {confirmModal.type === "add" && <Plus size={24} strokeWidth={3} />}
                  {confirmModal.type === "edit" && <Pencil size={22} strokeWidth={2.8} />}
                  {confirmModal.type === "delete" && <Trash2 size={24} strokeWidth={2.6} />}
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-display text-lg font-black text-d2-dark">
                      {confirmModal.type === "add" && "Tambah Kategori Baru?"}
                      {confirmModal.type === "edit" && "Simpan Perubahan Kategori?"}
                      {confirmModal.type === "delete" &&
                        `Hapus Kategori "${confirmModal.category.name}"?`}
                    </h3>
                    {/* eslint-disable-next-line @next/next/no-img-element */}<img src="/mascots/category-manager-capy.png" alt="" className="h-6 w-6 object-contain" />
                  </div>
                  <p className="text-xs font-bold text-d2-muted">
                    {confirmModal.type === "add" && "Konfirmasi Tambah Kategori"}
                    {confirmModal.type === "edit" && "Konfirmasi Edit Kategori"}
                    {confirmModal.type === "delete" && "Konfirmasi Hapus Kategori"}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setConfirmModal(null)}
                disabled={isProcessing}
                className="flex h-8 w-8 items-center justify-center rounded-xl border-2 border-d2-dark bg-d2-cream text-d2-dark hover:bg-d2-butter transition"
              >
                <X size={16} />
              </button>
            </div>

            {/* Description */}
            <p className="text-xs sm:text-sm font-semibold text-d2-dark/85 leading-relaxed">
              {confirmModal.type === "add" &&
                `Apakah kamu yakin ingin menambahkan kategori "${confirmModal.name}" ke daftar kategori ${
                  confirmModal.categoryType === "expense" ? "pengeluaran" : "pemasukan"
                }?`}
              {confirmModal.type === "edit" &&
                `Apakah kamu yakin ingin menyimpan perubahan pada kategori "${confirmModal.name}"? Perubahan stiker Capy dan warna akan langsung terupdate.`}
              {confirmModal.type === "delete" &&
                `Kategori "${confirmModal.category.name}" akan dihapus dari daftar pilihan. Catatan transaksi yang sudah ada dengan kategori ini tetap tersimpan aman.`}
            </p>

            {/* Preview Badge Card */}
            <div className="rounded-2xl border-2 border-d2-dark bg-d2-butter-light p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <CategoryIcon
                  iconName={
                    confirmModal.type === "delete"
                      ? confirmModal.category.icon
                      : confirmModal.icon
                  }
                  categoryName={
                    confirmModal.type === "delete"
                      ? confirmModal.category.name
                      : confirmModal.name
                  }
                  color={
                    confirmModal.type === "delete"
                      ? confirmModal.category.color
                      : confirmModal.color
                  }
                  size="md"
                />
                <div className="min-w-0">
                  <p className="font-display text-sm font-black text-d2-dark truncate">
                    {confirmModal.type === "delete"
                      ? confirmModal.category.name
                      : confirmModal.name}
                  </p>
                  <p className="text-[11px] font-bold text-d2-muted">
                    {confirmModal.type === "delete"
                      ? confirmModal.category.type === "expense"
                        ? "Pengeluaran"
                        : "Pemasukan"
                      : confirmModal.categoryType === "expense"
                      ? "Pengeluaran"
                      : "Pemasukan"}
                  </p>
                </div>
              </div>

              <span className="shrink-0 rounded-full border border-d2-dark bg-white px-2.5 py-0.5 text-[10px] font-black text-d2-dark">
                {confirmModal.type === "add" && "Baru"}
                {confirmModal.type === "edit" && "Diperbarui"}
                {confirmModal.type === "delete" && "Dihapus"}
              </span>
            </div>

            {/* Error Display */}
            {actionError && (
              <div className="rounded-xl border-2 border-d2-dark bg-d2-coral-light p-3 text-xs font-bold text-d2-dark flex items-center gap-2">
                <AlertTriangle size={15} className="shrink-0 text-[#D9383A]" />
                <span>{actionError}</span>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmModal(null)}
                disabled={isProcessing}
                className="rounded-xl border-2 border-d2-dark bg-white px-4 py-2.5 text-xs sm:text-sm font-extrabold text-d2-dark shadow-neo-sm hover:bg-d2-cream transition disabled:opacity-50"
              >
                Batal
              </button>

              <button
                type="button"
                onClick={handleExecuteConfirmedAction}
                disabled={isProcessing}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-xl border-2 border-d2-dark px-4 py-2.5 text-xs sm:text-sm font-black shadow-neo-sm transition disabled:opacity-50 active:translate-y-0.5",
                  confirmModal.type === "add" &&
                    "bg-d2-mint text-d2-dark hover:bg-emerald-400",
                  confirmModal.type === "edit" &&
                    "bg-d2-butter text-d2-dark hover:bg-d2-butter-warm",
                  confirmModal.type === "delete" &&
                    "bg-[#FF4D4D] text-white hover:bg-[#E03A3A]"
                )}
              >
                {isProcessing ? (
                  <span>Memproses...</span>
                ) : (
                  <>
                    {confirmModal.type === "add" && (
                      <>
                        <Plus size={16} strokeWidth={3} />
                        <span>Ya, Tambah Kategori</span>
                      </>
                    )}
                    {confirmModal.type === "edit" && (
                      <>
                        <Check size={16} strokeWidth={3} />
                        <span>Ya, Simpan Perubahan</span>
                      </>
                    )}
                    {confirmModal.type === "delete" && (
                      <>
                        <Trash2 size={16} strokeWidth={2.5} />
                        <span>Ya, Hapus Kategori</span>
                      </>
                    )}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

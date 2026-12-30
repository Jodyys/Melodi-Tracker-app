"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { addMonths, differenceInCalendarDays, format, parseISO } from "date-fns";
import {
  Calendar,
  CheckCircle2,
  HeartHandshake,
  Pencil,
  PiggyBank,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { DeleteConfirmationModal } from "@/components/ui/DeleteConfirmationModal";
import {
  CoralPageHeader,
  NeoCard,
} from "@/components/ui/NeoDesignSystem";
import { useCoupleWorkspace } from "@/hooks/useCoupleWorkspace";
import { useLanguage } from "@/hooks/useLanguage";
import { SAVINGS_GOAL_PRESETS } from "@/utils/categories";
import {
  formatIDR,
  formatIDRInputDisplay,
  parseIDRInput,
} from "@/utils/currency";
import { SavingsGoal } from "@/types/database";

const LEGACY_DREAM_PRESET_KEYS = {
  custom: "melodi_custom_dream_presets_v1",
  overrides: "melodi_dream_preset_overrides_v1",
  hidden: "melodi_hidden_dream_presets_v1",
  migrated: "melodi_dream_templates_migrated_v1",
};

interface DreamPresetItem {
  id: string;
  name: string;
  icon: string;
  color: string;
  suggestedTarget: number;
  isCustom?: boolean;
}

const DREAM_ICON_OPTIONS = [
  "dream:vacation",
  "dream:emergency",
  "dream:laptop",
  "dream:wedding",
  "dream:home",
  "dream:couple",
];

const getBuiltInPresetId = (name: string) =>
  `builtin-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;

function normalizeDreamIcon(name: string, icon: string): string {
  if (DREAM_ICON_OPTIONS.includes(icon)) return icon;
  const label = `${name} ${icon}`.toLowerCase();
  if (/vacation|travel|trip|liburan|plane/.test(label)) return "dream:vacation";
  if (/emergency|shield|darurat|safety/.test(label)) return "dream:emergency";
  if (/laptop|computer|tech/.test(label)) return "dream:laptop";
  if (/wedding|marriage|nikah|heart/.test(label)) return "dream:wedding";
  if (/home|house|rumah/.test(label)) return "dream:home";
  return "dream:couple";
}

const DREAM_COLOR_OPTIONS = [
  "#5CE18B",
  "#E6F377",
  "#DFC5FE",
  "#F47A75",
  "#FFE46B",
  "#A3D8FF",
  "#FFADCC",
];

export default function SavingsGoalsPage() {
  const {
    profile,
    members,
    couple,
    savingsGoals,
    addSavingsGoal,
    editSavingsGoal,
    removeSavingsGoal,
    dreamPlannerSettings,
    saveDreamPlannerSettings,
  } = useCoupleWorkspace();

  const { language, t } = useLanguage();
  const [name, setName] = useState<string>("");
  const [targetDisplay, setTargetDisplay] = useState<string>("");
  const [currentDisplay, setCurrentDisplay] = useState<string>("");
  const [targetDate, setTargetDate] = useState<string>(() =>
    format(addMonths(new Date(), 6), "yyyy-MM-dd")
  );
  const [selectedIcon, setSelectedIcon] = useState<string>("dream:vacation");
  const [selectedColor, setSelectedColor] = useState<string>("#DFC5FE");
  const [notes, setNotes] = useState<string>("");

  const [isCreating, setIsCreating] = useState<boolean>(false);
  const [activeGoalForContribution, setActiveGoalForContribution] =
    useState<SavingsGoal | null>(null);
  const [contributionDisplay, setContributionDisplay] = useState<string>("");
  const [savingMovement, setSavingMovement] = useState(false);
  const [movementError, setMovementError] = useState("");
  const [contributionMode, setContributionMode] = useState<"add" | "withdraw">(
    "add"
  );
  const [banner, setBanner] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [goalPendingDelete, setGoalPendingDelete] =
    useState<SavingsGoal | null>(null);
  const [isDeletingGoal, setIsDeletingGoal] = useState<boolean>(false);

  // Edit existing goal state
  const [editingGoal, setEditingGoal] = useState<SavingsGoal | null>(null);
  const [editName, setEditName] = useState<string>("");
  const [editTargetDisplay, setEditTargetDisplay] = useState<string>("");
  const [editCurrentDisplay, setEditCurrentDisplay] = useState<string>("");
  const [editTargetDate, setEditTargetDate] = useState<string>("");
  const [editIcon, setEditIcon] = useState<string>("dream:vacation");
  const [editColor, setEditColor] = useState<string>("#DFC5FE");
  const [editNotes, setEditNotes] = useState<string>("");
  const [isSavingEdit, setIsSavingEdit] = useState<boolean>(false);

  const [editingPresetId, setEditingPresetId] = useState<string | null>(null);
  const [isAddCategoryOpen, setIsAddCategoryOpen] = useState<boolean>(false);
  const [newCatName, setNewCatName] = useState<string>("");
  const [newCatIcon, setNewCatIcon] = useState<string>("dream:couple");
  const [newCatColor, setNewCatColor] = useState<string>("#A3D8FF");
  const [newCatTargetDisplay, setNewCatTargetDisplay] = useState<string>("");

  const customPresets = dreamPlannerSettings.custom_presets || [];
  const presetOverrides = dreamPlannerSettings.preset_overrides || {};
  const hiddenPresetIds = dreamPlannerSettings.hidden_preset_ids || [];
  const legacyMigrationStarted = useRef(false);

  useEffect(() => {
    if (!couple?.id) return;
    if (legacyMigrationStarted.current || typeof window === "undefined") return;
    if (localStorage.getItem(LEGACY_DREAM_PRESET_KEYS.migrated)) return;
    legacyMigrationStarted.current = true;

    if (dreamPlannerSettings.updated_at !== new Date(0).toISOString()) {
      localStorage.setItem(LEGACY_DREAM_PRESET_KEYS.migrated, "true");
      return;
    }

    try {
      const custom = JSON.parse(localStorage.getItem(LEGACY_DREAM_PRESET_KEYS.custom) || "[]");
      const overrides = JSON.parse(localStorage.getItem(LEGACY_DREAM_PRESET_KEYS.overrides) || "{}");
      const hidden = JSON.parse(localStorage.getItem(LEGACY_DREAM_PRESET_KEYS.hidden) || "[]");
      const hasLegacySettings =
        (Array.isArray(custom) && custom.length > 0) ||
        (overrides && typeof overrides === "object" && Object.keys(overrides).length > 0) ||
        (Array.isArray(hidden) && hidden.length > 0);

      if (!hasLegacySettings) {
        localStorage.setItem(LEGACY_DREAM_PRESET_KEYS.migrated, "true");
        return;
      }
      void saveDreamPlannerSettings({
        custom_presets: Array.isArray(custom) ? custom : [],
        preset_overrides: overrides && typeof overrides === "object" && !Array.isArray(overrides) ? overrides : {},
        hidden_preset_ids: Array.isArray(hidden) ? hidden : [],
      }).then(() => {
        localStorage.setItem(LEGACY_DREAM_PRESET_KEYS.migrated, "true");
      }).catch(() => {
        legacyMigrationStarted.current = false;
      });
    } catch {
      legacyMigrationStarted.current = false;
    }
  }, [couple?.id, dreamPlannerSettings.updated_at, saveDreamPlannerSettings]);

  const persistDreamPresetChanges = (
    nextCustom: DreamPresetItem[],
    nextOverrides: Record<string, DreamPresetItem>,
    nextHidden: string[]
  ) => {
    return saveDreamPlannerSettings({
      custom_presets: nextCustom,
      preset_overrides: nextOverrides,
      hidden_preset_ids: nextHidden,
    });
  };

  const allPresets: DreamPresetItem[] = [
    ...SAVINGS_GOAL_PRESETS.map((p, index) => {
      const id = getBuiltInPresetId(p.name);
      return presetOverrides[id] || {
        ...p,
        id,
        icon: DREAM_ICON_OPTIONS[index] || "dream:couple",
        isCustom: false,
      };
    }).filter((preset) => !hiddenPresetIds.includes(preset.id || "")),
    ...customPresets.map((preset) => ({
      ...preset,
      icon: normalizeDreamIcon(preset.name, preset.icon),
    })),
  ];

  const applyPreset = (preset: DreamPresetItem) => {
    setName(preset.name);
    setSelectedIcon(preset.icon);
    setSelectedColor(preset.color);
    setTargetDisplay(
      preset.suggestedTarget > 0
        ? formatIDRInputDisplay(preset.suggestedTarget)
        : ""
    );
  };

  const handleAddCustomCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newCatName.trim();
    if (!trimmed) return;
    const item: DreamPresetItem = {
      id: editingPresetId || `custom-${Date.now()}`,
      name: trimmed,
      icon: newCatIcon,
      color: newCatColor,
      suggestedTarget: parseIDRInput(newCatTargetDisplay),
      isCustom: editingPresetId?.startsWith("custom-") || !editingPresetId,
    };
    let nextCustom = customPresets;
    let nextOverrides = presetOverrides;
    if (item.isCustom) {
      nextCustom = editingPresetId
        ? customPresets.map((preset) => preset.id === editingPresetId ? item : preset)
        : [...customPresets, item];
    } else if (editingPresetId) {
      nextOverrides = { ...presetOverrides, [editingPresetId]: item };
    }
    try {
      await persistDreamPresetChanges(nextCustom, nextOverrides, hiddenPresetIds);
      applyPreset(item);
      setNewCatName("");
      setNewCatTargetDisplay("");
      setEditingPresetId(null);
      setIsAddCategoryOpen(false);
      setBanner(`Kategori Dream Planner "${trimmed}" berhasil disimpan!`);
      setErrorMsg(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Gagal menyimpan kategori.");
    }
  };

  const openEditPreset = (preset: DreamPresetItem) => {
    setEditingPresetId(preset.id || null);
    setNewCatName(preset.name);
    setNewCatIcon(normalizeDreamIcon(preset.name, preset.icon));
    setNewCatColor(preset.color);
    setNewCatTargetDisplay(preset.suggestedTarget > 0 ? formatIDRInputDisplay(preset.suggestedTarget) : "");
    setIsAddCategoryOpen(true);
  };

  const handleDeletePreset = async (preset: DreamPresetItem) => {
    if (!preset.id) return;
    const nextCustom = preset.isCustom
      ? customPresets.filter((item) => item.id !== preset.id)
      : customPresets;
    const nextOverrides = { ...presetOverrides };
    delete nextOverrides[preset.id];
    const nextHidden = preset.isCustom
      ? hiddenPresetIds
      : hiddenPresetIds.includes(preset.id)
        ? hiddenPresetIds
        : [...hiddenPresetIds, preset.id];
    try {
      await persistDreamPresetChanges(nextCustom, nextOverrides, nextHidden);
      setBanner(`Kategori "${preset.name}" dihapus dari template.`);
      setErrorMsg(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Gagal menghapus kategori.");
    }
  };

  const handleRestoreBuiltInPresets = async () => {
    try {
      await persistDreamPresetChanges(customPresets, presetOverrides, []);
      setBanner("Semua kategori bawaan Dream Planner dipulihkan.");
      setErrorMsg(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Gagal memulihkan kategori.");
    }
  };

  const openAddPreset = () => {
    setEditingPresetId(null);
    setNewCatName("");
    setNewCatIcon("dream:couple");
    setNewCatColor("#A3D8FF");
    setNewCatTargetDisplay("");
    setIsAddCategoryOpen(true);
  };

  const openEditGoalModal = (goal: SavingsGoal) => {
    setEditingGoal(goal);
    setEditName(goal.name);
    setEditTargetDisplay(formatIDRInputDisplay(goal.target_amount));
    setEditCurrentDisplay(
      goal.current_amount > 0 ? formatIDRInputDisplay(goal.current_amount) : ""
    );
    setEditTargetDate(goal.target_date || "");
    setEditIcon(goal.icon || "Plane");
    setEditColor(goal.color || "#DFC5FE");
    setEditNotes(goal.notes || "");
  };

  const handleSaveEditGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingGoal) return;
    const targetAmount = parseIDRInput(editTargetDisplay);
    const currentAmount = parseIDRInput(editCurrentDisplay);
    if (!editName.trim() || targetAmount <= 0) return;

    setIsSavingEdit(true);
    try {
      await editSavingsGoal(editingGoal.id, {
        name: editName.trim(),
        target_amount: targetAmount,
        current_amount: currentAmount,
        target_date: editTargetDate || undefined,
        icon: editIcon,
        color: editColor,
        notes: editNotes.trim() || undefined,
      }, editingGoal.updated_at);
      setBanner(`Target "${editName.trim()}" berhasil diperbarui!`);
      setEditingGoal(null);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal memperbarui target."
      );
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleCreateGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    setBanner(null);
    setErrorMsg(null);

    const targetAmount = parseIDRInput(targetDisplay);
    const currentAmount = parseIDRInput(currentDisplay);

    if (!name.trim() || name.trim().length < 2) {
      setErrorMsg("Masukkan nama target tabungan (minimal 2 karakter).");
      return;
    }
    if (targetAmount <= 0) {
      setErrorMsg("Target nominal harus lebih besar dari Rp0.");
      return;
    }

    setIsCreating(true);
    try {
      await addSavingsGoal({
        name: name.trim(),
        target_amount: targetAmount,
        current_amount: currentAmount,
        target_date: targetDate || undefined,
        icon: selectedIcon,
        color: selectedColor,
        notes: notes.trim() || undefined,
      });
      setName("");
      setTargetDisplay("");
      setCurrentDisplay("");
      setTargetDate(format(addMonths(new Date(), 6), "yyyy-MM-dd"));
      setNotes("");
      setBanner("Target tabungan impian baru berhasil dibuat! 🎉");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal membuat target tabungan."
      );
    } finally {
      setIsCreating(false);
    }
  };

  const handleContributionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeGoalForContribution || !profile || savingMovement) return;
    const goal = activeGoalForContribution;
    const delta = parseIDRInput(contributionDisplay);
    if (delta <= 0) return;
    const withdrawing = contributionMode === "withdraw";
    if (withdrawing && delta > goal.current_amount) {
      setMovementError("Jumlah penarikan melebihi saldo tabungan.");
      return;
    }
    setMovementError("");
    setSavingMovement(true);
    try {
      const update = withdrawing
        ? {
            current_amount: goal.current_amount - delta,
            withdrawn_amount: Number(goal.withdrawn_amount ?? 0) + delta,
          }
        : {
            current_amount: goal.current_amount + delta,
            contributions: {
              ...goal.contributions,
              [profile.id]: (goal.contributions?.[profile.id] ?? 0) + delta,
            },
          };
      await editSavingsGoal(goal.id, update, goal.updated_at);
    } catch (error) {
      setMovementError(error instanceof Error ? error.message : "Gagal menyimpan perubahan.");
      return;
    } finally {
      setSavingMovement(false);
    }

    setBanner(
      `${
        contributionMode === "add" ? "Berhasil menambah" : "Berhasil menarik"
      } ${formatIDR(delta)} ${
        contributionMode === "add" ? "ke" : "dari"
      } "${activeGoalForContribution.name}"!`
    );
    setActiveGoalForContribution(null);
    setContributionDisplay("");
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <CoralPageHeader
          title={t.navSavings}
          subtitle={language === "en" ? "Achieve your shared future savings dreams together with Capy & Bara" : "Wujudkan target tabungan masa depan berdua bareng Capy & Bara"}
          backHref="/dashboard"
          backLabel={t.kembali}
        />

        {/* Quick Switcher: Tabungan <-> Catatan Pribadi */}
        <div className="grid grid-cols-2 gap-2 rounded-full border-2 border-d2-dark bg-white p-1 shadow-neo-sm">
          <div className="flex items-center justify-center gap-1.5 rounded-full bg-d2-dark py-2 px-3 text-xs font-black text-white">
            <span>🐷</span>
            <span>{language === "en" ? "Savings" : "Tabungan"}</span>
          </div>
          <Link
            href="/notes"
            className="flex items-center justify-center gap-1.5 rounded-full py-2 px-3 text-xs font-black text-d2-dark hover:bg-d2-cream transition"
          >
            <span>📝</span>
            <span>{language === "en" ? "Personal Notes" : "Catatan Pribadi"}</span>
          </Link>
        </div>

        {!couple ? (
          <NeoCard className="p-8 text-center">
            <HeartHandshake size={28} className="mx-auto mb-3 text-d2-dark" />
            <h2 className="font-display text-xl font-black text-d2-dark">
              Hubungkan Couple Workspace untuk Membuat Dream Planner
            </h2>
            <Link
              href="/invite"
              className="mt-4 inline-flex items-center gap-2 rounded-2xl border-2 border-d2-dark bg-d2-butter px-5 py-2.5 text-xs font-black text-d2-dark shadow-neo-sm"
            >
              Sambungkan Couple Workspace
            </Link>
          </NeoCard>
        ) : (
          <>
            {banner && (
              <div className="rounded-2xl border-2 border-d2-dark bg-d2-mint p-4 text-sm font-black text-d2-dark flex items-center gap-2 shadow-neo-sm">
                <CheckCircle2 size={17} />
                <span>{banner}</span>
              </div>
            )}

            {errorMsg && (
              <div className="rounded-2xl border-2 border-d2-dark bg-d2-coral-light p-4 text-sm font-black text-d2-dark shadow-neo-sm">
                {errorMsg}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
              {/* Left Column: Active Goals */}
              <div className="lg:col-span-7 space-y-4">
                {savingsGoals.length === 0 ? (
                  <NeoCard className="p-10 text-center">
                    <PiggyBank size={36} className="mx-auto mb-3 text-d2-dark" />
                    <h2 className="font-display text-lg font-black text-d2-dark">
                      Belum ada target tabungan impian
                    </h2>
                    <p className="mt-1 text-xs font-bold text-d2-muted max-w-sm mx-auto">
                      Pilih template di sebelah kanan untuk mulai melacak
                      tabungan bersama pasanganmu!
                    </p>
                  </NeoCard>
                ) : (
                  savingsGoals.map((goal) => {
                    const pct =
                      goal.target_amount > 0
                        ? Math.min(
                            100,
                            Math.round(
                              (goal.current_amount / goal.target_amount) * 100
                            )
                          )
                        : 0;
                    const remaining = Math.max(
                      0,
                      goal.target_amount - goal.current_amount
                    );
                    const daysLeft = goal.target_date
                      ? differenceInCalendarDays(
                          parseISO(goal.target_date),
                          new Date()
                        )
                      : null;

                    return (
                      <NeoCard key={goal.id} className="p-4 sm:p-6 space-y-4">
                        <div className="flex items-start justify-between gap-2 sm:gap-3">
                          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3.5">
                            <CategoryIcon
                              iconName={goal.icon}
                              color={goal.color}
                              size="sm"
                              className="!h-10 !w-10 sm:!h-12 sm:!w-12"
                            />
                            <div>
                              <div className="flex items-center gap-2">
                                <h3 className="font-display text-base sm:text-xl font-black text-d2-dark">
                                  {goal.name}
                                </h3>
                                {pct >= 100 && (
                                  <span className="rounded-full border-2 border-d2-dark bg-d2-mint px-2.5 py-0.5 text-[11px] font-black text-d2-dark">
                                    Tercapai! 🎉
                                  </span>
                                )}
                              </div>
                              {goal.notes && (
                                <p className="text-xs font-bold text-d2-muted mt-0.5">
                                  {goal.notes}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => openEditGoalModal(goal)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-xl border-2 border-d2-dark bg-d2-butter text-d2-dark shadow-neo-sm active:scale-95 transition-transform duration-75"
                              title="Edit target"
                            >
                              <Pencil size={14} />
                            </button>
                            <button
                              type="button"
                              onClick={() => setGoalPendingDelete(goal)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-xl border-2 border-d2-dark bg-d2-coral-light text-d2-dark shadow-neo-sm active:scale-95 transition-transform duration-75"
                              title="Hapus target"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                          <div className="rounded-2xl border-2 border-d2-dark bg-d2-cream p-3">
                            <p className="text-[11px] font-black uppercase text-d2-muted">
                              Terkumpul
                            </p>
                            <p className="mt-1 font-display text-base font-black text-d2-dark">
                              {formatIDR(goal.current_amount)}
                            </p>
                          </div>

                          <div className="rounded-2xl border-2 border-d2-dark bg-d2-cream p-3">
                            <p className="text-[11px] font-black uppercase text-d2-muted">
                              Target
                            </p>
                            <p className="mt-1 font-display text-base font-black text-d2-dark">
                              {formatIDR(goal.target_amount)}
                            </p>
                          </div>

                          <div className="col-span-2 sm:col-span-1 rounded-2xl border-2 border-d2-dark bg-d2-butter p-3">
                            <p className="text-[11px] font-black uppercase text-d2-dark/80">
                              Kurang
                            </p>
                            <p className="mt-1 font-display text-base font-black text-d2-dark">
                              {formatIDR(remaining)}
                            </p>
                          </div>
                        </div>

                        {!!goal.withdrawn_amount && (
                          <p className="text-xs font-bold text-d2-muted">
                            Total ditarik dari tabungan: {formatIDR(goal.withdrawn_amount)}
                          </p>
                        )}

                        {/* Partner Contribution Breakdown */}
                        {goal.contributions && Object.keys(goal.contributions).length > 0 && (
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[10px] font-black uppercase text-d2-muted">
                              Kontribusi:
                            </span>
                            {Object.entries(goal.contributions)
                              .filter(([, amt]) => amt > 0)
                              .map(([uid, amt]) => {
                                const m = members.find((mem) => mem.user_id === uid);
                                const mName = m?.profile?.full_name.split(" ")[0] || "Partner";
                                return (
                                  <span
                                    key={uid}
                                    className="inline-flex items-center gap-1 rounded-full border border-d2-dark bg-d2-lavender/60 px-2.5 py-0.5 text-[11px] font-black text-d2-dark"
                                  >
                                    <span>{mName}:</span>
                                    <span className="tabular-nums">{formatIDR(amt)}</span>
                                  </span>
                                );
                              })}
                          </div>
                        )}

                        <div>
                          <div className="flex items-center justify-between text-xs font-black text-d2-dark mb-1.5">
                            <span>Progres ({pct}%)</span>
                            {goal.target_date && (
                              <span className="inline-flex items-center gap-1 text-d2-muted font-bold">
                                <Calendar size={12} />
                                Target:{" "}
                                {format(
                                  parseISO(goal.target_date),
                                  "dd MMM yyyy"
                                )}
                                {daysLeft !== null &&
                                  (daysLeft >= 0
                                    ? ` (${daysLeft} hari lagi)`
                                    : " (Lewat target)")}
                              </span>
                            )}
                          </div>
                          <div className="h-4 w-full rounded-full border-2 border-d2-dark bg-d2-cream overflow-hidden">
                            <div
                              style={{
                                width: `${pct}%`,
                                backgroundColor: goal.color,
                              }}
                              className="h-full transition-all duration-500"
                            />
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setActiveGoalForContribution(goal);
                                setMovementError("");
                                setContributionMode("add");
                                setContributionDisplay("");
                              }}
                              className="inline-flex items-center gap-1.5 rounded-xl border-2 border-d2-dark bg-d2-mint px-3.5 py-2 text-xs font-black text-d2-dark shadow-neo-sm transition hover:-translate-y-0.5"
                            >
                              <Plus size={14} strokeWidth={2.8} />
                              <span>Tambah Tabungan</span>
                            </button>

                            {goal.current_amount > 0 && (
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveGoalForContribution(goal);
                                  setMovementError("");
                                  setContributionMode("withdraw");
                                  setContributionDisplay("");
                                }}
                                className="inline-flex items-center gap-1.5 rounded-xl border-2 border-d2-dark bg-white px-3.5 py-2 text-xs font-black text-d2-dark hover:bg-d2-cream"
                              >
                                <span>Tarik Dana</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </NeoCard>
                    );
                  })
                )}
              </div>

              {/* Right Column: Create New Goal */}
              <div className="lg:col-span-5">
                <NeoCard className="p-6 space-y-5">
                  <div>
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-d2-butter border-2 border-d2-dark px-3 py-1 text-xs font-black text-d2-dark mb-2">
                      <Sparkles size={12} />
                      <span>Target Impian Baru</span>
                    </div>
                    <h2 className="font-display text-xl font-black text-d2-dark">
                      Buat Tabungan Impian Berdua
                    </h2>
                  </div>

                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <p className="text-xs font-black uppercase tracking-wider text-d2-muted">
                        Kategori / Template Cepat
                      </p>
                      <div className="flex shrink-0 items-center gap-1.5">
                        {hiddenPresetIds.length > 0 && (
                          <button
                            type="button"
                            onClick={() => void handleRestoreBuiltInPresets()}
                            className="inline-flex items-center gap-1 rounded-full border-2 border-d2-dark bg-white px-2 py-0.5 text-[10px] font-black text-d2-dark"
                          >
                            <RotateCcw size={11} />
                            <span>Pulihkan</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={openAddPreset}
                          className="inline-flex items-center gap-1 rounded-full border-2 border-d2-dark bg-d2-mint px-2.5 py-0.5 text-[11px] font-black text-d2-dark shadow-neo-sm active:scale-95 transition-transform duration-75"
                        >
                          <Plus size={12} strokeWidth={3} />
                          <span>Kategori</span>
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {allPresets.map((preset) => (
                        <div key={preset.id || preset.name} className="relative flex min-w-0 items-center">
                          <button
                            type="button"
                            onClick={() => applyPreset(preset)}
                            className="w-full flex min-w-0 items-center gap-2 rounded-xl border-2 border-d2-dark bg-d2-cream p-2 pr-[58px] text-left text-xs font-black text-d2-dark transition hover:bg-d2-butter"
                          >
                            <CategoryIcon
                              iconName={preset.icon}
                              color={preset.color}
                              size="sm"
                            />
                            <span className="truncate">{preset.name}</span>
                          </button>
                          <div className="absolute right-1 flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => openEditPreset(preset)}
                              aria-label={`Edit kategori ${preset.name}`}
                              title={`Edit ${preset.name}`}
                              className="flex h-6 w-6 items-center justify-center rounded-lg border border-d2-dark bg-d2-butter text-d2-dark"
                            >
                              <Pencil size={11} />
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleDeletePreset(preset)}
                              aria-label={`Hapus kategori ${preset.name}`}
                              title={`Hapus ${preset.name} dari template`}
                              className="flex h-6 w-6 items-center justify-center rounded-lg border border-d2-dark bg-d2-coral-light text-d2-dark"
                            >
                              <Trash2 size={11} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <form onSubmit={handleCreateGoal} className="space-y-4">
                    <div>
                      <label className="block text-xs font-black uppercase tracking-wider text-d2-muted mb-1.5">
                        Nama Impian
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Contoh: Liburan Anniversary ke Bali 🌴"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full rounded-2xl border-2 border-d2-dark bg-white px-4 py-2.5 text-sm font-extrabold text-d2-dark focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-black uppercase tracking-wider text-d2-muted mb-1.5">
                          Target Nominal (IDR)
                        </label>
                        <div className="flex items-center rounded-2xl border-2 border-d2-dark bg-white px-3 py-2.5">
                          <span className="text-xs font-black mr-1.5">Rp</span>
                          <input
                            type="text"
                            inputMode="numeric"
                            required
                            placeholder="15.000.000"
                            value={targetDisplay}
                            onChange={(e) => {
                              const num = parseIDRInput(e.target.value);
                              setTargetDisplay(
                                num > 0 ? formatIDRInputDisplay(num) : ""
                              );
                            }}
                            className="w-full bg-transparent text-sm font-black text-d2-dark focus:outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-black uppercase tracking-wider text-d2-muted mb-1.5">
                          Saldo Awal (IDR)
                        </label>
                        <div className="flex items-center rounded-2xl border-2 border-d2-dark bg-white px-3 py-2.5">
                          <span className="text-xs font-black mr-1.5">Rp</span>
                          <input
                            type="text"
                            inputMode="numeric"
                            placeholder="0"
                            value={currentDisplay}
                            onChange={(e) => {
                              const num = parseIDRInput(e.target.value);
                              setCurrentDisplay(
                                num > 0 ? formatIDRInputDisplay(num) : ""
                              );
                            }}
                            className="w-full bg-transparent text-sm font-black text-d2-dark focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-black uppercase tracking-wider text-d2-muted mb-1.5">
                        Target Tanggal (Opsional)
                      </label>
                      <div className="flex items-center rounded-2xl border-2 border-d2-dark bg-white px-3.5 py-2.5 shadow-neo-sm">
                        <Calendar
                          size={16}
                          className="text-d2-coral mr-2.5 shrink-0"
                        />
                        <input
                          type="date"
                          value={targetDate}
                          onChange={(e) => setTargetDate(e.target.value)}
                          className="w-full bg-transparent text-sm font-extrabold text-d2-dark focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-black uppercase tracking-wider text-d2-muted mb-1.5">
                        Catatan / Motivasi (Opsional)
                      </label>
                      <input
                        type="text"
                        placeholder="Contoh: Nabung Rp1.500.000/bulan berdua!"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className="w-full rounded-2xl border-2 border-d2-dark bg-white px-3.5 py-2.5 text-sm font-bold text-d2-dark focus:outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isCreating}
                      className="w-full rounded-2xl border-[2.5px] border-d2-dark bg-d2-dark py-3.5 px-5 font-display text-sm font-black text-white shadow-neo-sm transition hover:-translate-y-0.5 disabled:opacity-50"
                    >
                      {isCreating
                        ? "Membuat Target..."
                        : "Simpan Target Impian"}
                    </button>
                  </form>
                </NeoCard>
              </div>
            </div>
          </>
        )}

        {/* CONTRIBUTION / WITHDRAW MODAL */}
        {activeGoalForContribution && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-d2-dark/60 backdrop-blur-sm p-4">
            <div className="w-full max-w-md rounded-3xl border-[2.5px] border-d2-dark bg-white p-6 shadow-neo-lg space-y-4">
              <h3 className="font-display text-xl font-black text-d2-dark">
                {contributionMode === "add"
                  ? `Tambah Tabungan ke "${activeGoalForContribution.name}"`
                  : `Tarik Dana dari "${activeGoalForContribution.name}"`}
              </h3>
              <p className="text-xs font-bold text-d2-muted">
                Terkumpul saat ini:{" "}
                <strong className="text-d2-dark">
                  {formatIDR(activeGoalForContribution.current_amount)}
                </strong>{" "}
                / Target:{" "}
                <strong className="text-d2-dark">
                  {formatIDR(activeGoalForContribution.target_amount)}
                </strong>
              </p>

              <form onSubmit={handleContributionSubmit} className="space-y-4">
                {movementError && <p role="alert" className="text-sm font-bold text-red-700">{movementError}</p>}
                <div className="flex items-center rounded-2xl border-2 border-d2-dark bg-d2-cream px-4 py-3">
                  <span className="font-display text-lg font-black mr-2">
                    Rp
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    autoFocus
                    required
                    placeholder="500.000"
                    value={contributionDisplay}
                    onChange={(e) => {
                      const num = parseIDRInput(e.target.value);
                      setContributionDisplay(
                        num > 0 ? formatIDRInputDisplay(num) : ""
                      );
                    }}
                    className="w-full bg-transparent font-display text-xl font-black text-d2-dark focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {[100_000, 250_000, 500_000, 1_000_000].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() =>
                        setContributionDisplay(formatIDRInputDisplay(amt))
                      }
                      className="rounded-xl border-2 border-d2-dark bg-white px-2.5 py-1 text-xs font-black text-d2-dark hover:bg-d2-butter"
                    >
                      {formatIDR(amt)}
                    </button>
                  ))}
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setActiveGoalForContribution(null)}
                    className="rounded-2xl border-2 border-d2-dark bg-white px-4 py-2.5 text-xs font-black text-d2-dark"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={savingMovement}
                    className="rounded-2xl border-2 border-d2-dark bg-d2-mint px-5 py-2.5 font-display text-xs font-black text-d2-dark shadow-neo-sm"
                  >
                    {contributionMode === "add"
                      ? "Konfirmasi Setor"
                      : "Konfirmasi Tarik"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <DeleteConfirmationModal
          isOpen={Boolean(goalPendingDelete)}
          title="Hapus Target Tabungan?"
          description="Target tabungan ini akan dihapus dari ruang bersama kalian dan tidak bisa dikembalikan."
          itemDetails={
            goalPendingDelete
              ? {
                  label: goalPendingDelete.name,
                  amount: `${formatIDR(goalPendingDelete.current_amount)} / ${formatIDR(goalPendingDelete.target_amount)}`,
                }
              : undefined
          }
          confirmLabel="Ya, Hapus Target"
          isDeleting={isDeletingGoal}
          onCancel={() => setGoalPendingDelete(null)}
          onConfirm={async () => {
            if (!goalPendingDelete) return;
            setIsDeletingGoal(true);
            try {
              await removeSavingsGoal(goalPendingDelete.id);
              setGoalPendingDelete(null);
            } finally {
              setIsDeletingGoal(false);
            }
          }}
        />

        {/* Edit Goal Modal */}
        {editingGoal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-d2-dark/65 p-3.5">
            <div className="w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-3xl border-[2.5px] border-d2-dark bg-d2-cream p-4 sm:p-6 shadow-neo-lg space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-base sm:text-lg font-black text-d2-dark">
                  Edit Target Impian
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingGoal(null)}
                  className="flex h-8 w-8 items-center justify-center rounded-xl border-2 border-d2-dark bg-white text-d2-dark shrink-0"
                >
                  <X size={15} />
                </button>
              </div>

              <form onSubmit={handleSaveEditGoal} className="space-y-3">
                <div>
                  <label className="block text-[11px] font-black uppercase text-d2-muted mb-1">
                    Nama Impian
                  </label>
                  <input
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full rounded-xl border-2 border-d2-dark bg-white px-3.5 py-2 text-sm font-extrabold text-d2-dark focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-black uppercase text-d2-muted mb-1">
                      Target (IDR)
                    </label>
                    <div className="flex items-center rounded-xl border-2 border-d2-dark bg-white px-2.5 py-2">
                      <span className="text-xs font-black mr-1">Rp</span>
                      <input
                        type="text"
                        inputMode="numeric"
                        required
                        value={editTargetDisplay}
                        onChange={(e) => {
                          const num = parseIDRInput(e.target.value);
                          setEditTargetDisplay(
                            num > 0 ? formatIDRInputDisplay(num) : ""
                          );
                        }}
                        className="w-full bg-transparent text-xs sm:text-sm font-black text-d2-dark focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-black uppercase text-d2-muted mb-1">
                      Terkumpul (IDR)
                    </label>
                    <div className="flex items-center rounded-xl border-2 border-d2-dark bg-white px-2.5 py-2">
                      <span className="text-xs font-black mr-1">Rp</span>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={editCurrentDisplay}
                        onChange={(e) => {
                          const num = parseIDRInput(e.target.value);
                          setEditCurrentDisplay(
                            num > 0 ? formatIDRInputDisplay(num) : ""
                          );
                        }}
                        className="w-full bg-transparent text-xs sm:text-sm font-black text-d2-dark focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-black uppercase text-d2-muted mb-1">
                    Target Tanggal
                  </label>
                  <input
                    type="date"
                    value={editTargetDate}
                    onChange={(e) => setEditTargetDate(e.target.value)}
                    className="w-full rounded-xl border-2 border-d2-dark bg-white px-3 py-2 text-xs sm:text-sm font-extrabold text-d2-dark focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-black uppercase text-d2-muted mb-1">
                    Pilih Ikon &amp; Warna
                  </label>
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {DREAM_ICON_OPTIONS.map((ic) => (
                      <button
                        key={ic}
                        type="button"
                        onClick={() => setEditIcon(ic)}
                        className={`rounded-xl p-1 border-2 ${
                          editIcon === ic
                            ? "border-d2-dark bg-d2-butter"
                            : "border-transparent bg-white"
                        }`}
                      >
                        <CategoryIcon iconName={ic} color={editColor} size="sm" />
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {DREAM_COLOR_OPTIONS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setEditColor(c)}
                        style={{ backgroundColor: c }}
                        className={`h-6 w-6 rounded-full border-2 border-d2-dark ${
                          editColor === c ? "scale-110 ring-2 ring-d2-dark" : ""
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-black uppercase text-d2-muted mb-1">
                    Catatan (Opsional)
                  </label>
                  <input
                    type="text"
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                    placeholder="Catatan singkat target ini"
                    className="w-full rounded-xl border-2 border-d2-dark bg-white px-3 py-2 text-xs sm:text-sm font-bold text-d2-dark focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditingGoal(null)}
                    className="rounded-xl border-2 border-d2-dark bg-white py-2.5 text-xs font-black text-d2-dark"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingEdit}
                    className="rounded-xl border-2 border-d2-dark bg-d2-mint py-2.5 text-xs font-black text-d2-dark shadow-neo-sm disabled:opacity-50"
                  >
                    {isSavingEdit ? "Menyimpan..." : "Simpan Perubahan"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Add Custom Dream Planner Category Modal */}
        {isAddCategoryOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-d2-dark/65 p-3.5">
            <div className="w-full max-w-sm rounded-3xl border-[2.5px] border-d2-dark bg-d2-cream p-4 sm:p-5 shadow-neo-lg space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-base font-black text-d2-dark">
                  {editingPresetId ? "Edit Kategori Dream Planner" : "Tambah Kategori Dream Planner"}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setIsAddCategoryOpen(false);
                    setEditingPresetId(null);
                  }}
                  className="flex h-8 w-8 items-center justify-center rounded-xl border-2 border-d2-dark bg-white text-d2-dark shrink-0"
                >
                  <X size={15} />
                </button>
              </div>

              <form onSubmit={handleAddCustomCategory} className="space-y-3">
                <div>
                  <label className="block text-[11px] font-black uppercase text-d2-muted mb-1">
                    Nama Kategori
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Beli Motor, Haji/Umroh, Konser"
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    className="w-full rounded-xl border-2 border-d2-dark bg-white px-3 py-2 text-xs sm:text-sm font-extrabold text-d2-dark focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-black uppercase text-d2-muted mb-1">
                    Estimasi Target (Opsional)
                  </label>
                  <div className="flex items-center rounded-xl border-2 border-d2-dark bg-white px-2.5 py-2">
                    <span className="text-xs font-black mr-1">Rp</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="10.000.000"
                      value={newCatTargetDisplay}
                      onChange={(e) => {
                        const num = parseIDRInput(e.target.value);
                        setNewCatTargetDisplay(
                          num > 0 ? formatIDRInputDisplay(num) : ""
                        );
                      }}
                      className="w-full bg-transparent text-xs sm:text-sm font-black text-d2-dark focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-black uppercase text-d2-muted mb-1">
                    Ikon Capybara
                  </label>
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {DREAM_ICON_OPTIONS.map((ic) => (
                      <button
                        key={ic}
                        type="button"
                        onClick={() => setNewCatIcon(ic)}
                        className={`rounded-xl p-1 border-2 ${
                          newCatIcon === ic
                            ? "border-d2-dark bg-d2-butter"
                            : "border-transparent bg-white"
                        }`}
                      >
                        <CategoryIcon iconName={ic} color={newCatColor} size="sm" />
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {DREAM_COLOR_OPTIONS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setNewCatColor(c)}
                        style={{ backgroundColor: c }}
                        className={`h-6 w-6 rounded-full border-2 border-d2-dark ${
                          newCatColor === c ? "scale-110 ring-2 ring-d2-dark" : ""
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setIsAddCategoryOpen(false);
                      setEditingPresetId(null);
                    }}
                    className="rounded-xl border-2 border-d2-dark bg-white py-2.5 text-xs font-black text-d2-dark"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl border-2 border-d2-dark bg-d2-mint py-2.5 text-xs font-black text-d2-dark shadow-neo-sm"
                  >
                    {editingPresetId ? "Simpan Perubahan" : "Simpan Kategori"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}

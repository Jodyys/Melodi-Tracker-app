"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { format } from "date-fns";
import {
  Budget,
  Category,
  Couple,
  CoupleMember,
  DreamPlannerSettings,
  Invitation,
  Profile,
  SavingsGoal,
  Transaction,
  TransactionScope,
} from "@/types/database";
import { DEFAULT_CATEGORIES } from "@/utils/categories";
import { formatIDR } from "@/utils/currency";
import {
  createCoupleCategory,
  createCoupleSavingsGoal,
  createCoupleTransaction,
  createCoupleWorkspace,
  deleteCoupleBudget,
  deleteCoupleCategory,
  deleteCoupleSavingsGoal,
  deleteCoupleTransaction,
  fetchWorkspaceBundle,
  generateCoupleInvitation,
  getCurrentUserProfile,
  joinCoupleWithCode,
  leaveActiveCoupleWorkspace,
  logoutCurrentUser,
  RealtimePayloadInfo,
  revokeCoupleInvitation,
  subscribeToCoupleWorkspaceRealtime,
  updateCoupleCategory,
  updateCoupleDetails,
  updateCoupleSavingsGoal,
  updateCoupleTransaction,
  toggleTransactionReaction,
  updateUserProfile,
  upsertCoupleBudget,
  saveCoupleDreamPlannerSettings,
} from "@/services/melodiService";
import { getSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase/client";

export interface ToastInfo {
  message: string;
  type: "success" | "info" | "error";
}

interface CoupleWorkspaceContextValue {
  profile: Profile | null;
  couple: Couple | null;
  members: CoupleMember[];
  partnerMember: CoupleMember | null;
  invitations: Invitation[];
  categories: Category[];
  transactions: Transaction[];
  budgets: Budget[];
  savingsGoals: SavingsGoal[];
  dreamPlannerSettings: DreamPlannerSettings;
  selectedMonth: string;
  setSelectedMonth: (monthYear: string) => void;
  isLoading: boolean;
  isRefreshing: boolean;
  error: string | null;
  realtimeStatus: "SUBSCRIBED" | "CONNECTING" | "CLOSED" | "ERROR";
  lastRealtimeEvent: RealtimePayloadInfo | null;
  isLiveSupabase: boolean;
  isPrivacyMode: boolean;
  togglePrivacyMode: () => void;
  toast: ToastInfo | null;
  showToast: (message: string, type?: "success" | "info" | "error") => void;
  hideToast: () => void;
  refreshAll: () => Promise<void>;
  setAuthenticatedProfile: (profile: Profile | null) => Promise<void>;
  signOut: () => Promise<void>;
  createWorkspace: (params: {
    name: string;
    anniversaryDate?: string;
  }) => Promise<Couple>;
  joinWorkspace: (code: string) => Promise<string>;
  leaveWorkspace: () => Promise<void>;
  createInvite: (params?: {
    invitedEmail?: string;
    expiresInDays?: number;
  }) => Promise<Invitation>;
  revokeInvite: (invitationId: string) => Promise<void>;
  addTransaction: (payload: {
    type: "income" | "expense";
    scope?: TransactionScope;
    amount: number;
    category_id: string;
    paid_by: string;
    description: string;
    occurred_on: string;
    wallet_name?: string;
  }) => Promise<Transaction>;
  editTransaction: (
    transactionId: string,
    payload: {
      type: "income" | "expense";
      scope?: TransactionScope;
      amount: number;
      category_id: string;
      paid_by: string;
      description: string;
      occurred_on: string;
      wallet_name?: string;
    }
  ) => Promise<Transaction>;
  removeTransaction: (transactionId: string) => Promise<void>;
  reactToTransaction: (transactionId: string, emoji: string) => Promise<void>;
  addCategory: (payload: {
    name: string;
    type: "expense" | "income";
    icon: string;
    color: string;
  }) => Promise<Category>;
  editCategory: (
    categoryId: string,
    updates: Partial<{
      name: string;
      type: "expense" | "income";
      icon: string;
      color: string;
    }>
  ) => Promise<Category>;
  removeCategory: (categoryId: string) => Promise<void>;
  saveBudget: (payload: {
    category_id: string | null;
    month_year: string;
    amount_limit: number;
  }) => Promise<Budget>;
  removeBudget: (budgetId: string) => Promise<void>;
  addSavingsGoal: (payload: {
    name: string;
    target_amount: number;
    current_amount: number;
    target_date?: string;
    icon: string;
    color: string;
    notes?: string;
  }) => Promise<SavingsGoal>;
  editSavingsGoal: (
    goalId: string,
    updates: Partial<{
      name: string;
      target_amount: number;
      current_amount: number;
      target_date: string | null;
      icon: string;
      color: string;
      notes: string;
      contributions: Record<string, number>;
      withdrawn_amount: number;
    }>,
    expectedUpdatedAt?: string
  ) => Promise<SavingsGoal>;
  removeSavingsGoal: (goalId: string) => Promise<void>;
  saveDreamPlannerSettings: (
    updates: Pick<
      DreamPlannerSettings,
      "custom_presets" | "preset_overrides" | "hidden_preset_ids"
    >
  ) => Promise<DreamPlannerSettings>;
  saveProfile: (updates: {
    full_name: string;
    avatar_color: string;
    avatar_emoji: string;
  }) => Promise<Profile>;
  saveCoupleDetails: (updates: {
    name: string;
    anniversary_date?: string | null;
  }) => Promise<Couple>;
}

const CoupleWorkspaceContext = createContext<
  CoupleWorkspaceContextValue | undefined
>(undefined);

export function CoupleWorkspaceProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [couple, setCouple] = useState<Couple | null>(null);
  const [members, setMembers] = useState<CoupleMember[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [savingsGoals, setSavingsGoals] = useState<SavingsGoal[]>([]);
  const [dreamPlannerSettings, setDreamPlannerSettings] =
    useState<DreamPlannerSettings>({
      couple_id: "",
      custom_presets: [],
      preset_overrides: {},
      hidden_preset_ids: [],
      updated_at: new Date(0).toISOString(),
    });
  const [selectedMonth, setSelectedMonth] = useState<string>(() =>
    format(new Date(), "yyyy-MM")
  );
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [realtimeStatus, setRealtimeStatus] = useState<
    "SUBSCRIBED" | "CONNECTING" | "CLOSED" | "ERROR"
  >("CLOSED");
  const [lastRealtimeEvent, setLastRealtimeEvent] =
    useState<RealtimePayloadInfo | null>(null);
  const [isPrivacyMode, setIsPrivacyMode] = useState<boolean>(false);
  const [toast, setToast] = useState<ToastInfo | null>(null);

  const showToast = useCallback(
    (message: string, type: "success" | "info" | "error" = "success") => {
      setToast({ message, type });
      setTimeout(() => {
        setToast((prev) => (prev?.message === message ? null : prev));
      }, 4000);
    },
    []
  );

  const hideToast = useCallback(() => {
    setToast(null);
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved =
        window.localStorage.getItem("melodi_privacy_mode") ??
        window.localStorage.getItem("d2money_privacy_mode");
      if (saved === "true") setIsPrivacyMode(true);
    }
  }, []);

  const togglePrivacyMode = useCallback(() => {
    setIsPrivacyMode((prev) => {
      const next = !prev;
      if (typeof window !== "undefined") {
        window.localStorage.setItem("melodi_privacy_mode", String(next));
        window.localStorage.setItem("d2money_privacy_mode", String(next));
      }
      return next;
    });
  }, []);

  const isLiveSupabase = useMemo(() => isSupabaseConfigured(), []);

  const loadData = useCallback(async (silent = false) => {
    if (!silent) {
      setIsLoading(true);
    } else {
      setIsRefreshing(true);
    }
    setError(null);

    try {
      const currentProfile = await getCurrentUserProfile();
      setProfile(currentProfile);

      if (!currentProfile) {
        setCouple(null);
        setMembers([]);
        setInvitations([]);
        setCategories(DEFAULT_CATEGORIES);
        setTransactions([]);
        setBudgets([]);
        setSavingsGoals([]);
        setDreamPlannerSettings({
          couple_id: "",
          custom_presets: [],
          preset_overrides: {},
          hidden_preset_ids: [],
          updated_at: new Date(0).toISOString(),
        });
        return;
      }

      const bundle = await fetchWorkspaceBundle();
      setCouple(bundle.couple);
      setMembers(bundle.members);
      setInvitations(bundle.invitations);
      setCategories(bundle.categories);
      setTransactions(bundle.transactions);
      setBudgets(bundle.budgets);
      setSavingsGoals(bundle.savingsGoals);
      setDreamPlannerSettings(bundle.dreamPlannerSettings);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to load workspace data.";
      setError(msg);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadData(false);

    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange(() => {
        void loadData(true);
      });
      return () => {
        subscription.unsubscribe();
      };
    }
  }, [loadData]);

  // Subscribe to Realtime changes whenever the user is in an active couple workspace
  useEffect(() => {
    if (!couple?.id) {
      setRealtimeStatus("CLOSED");
      return;
    }

    const unsubscribe = subscribeToCoupleWorkspaceRealtime(
      couple.id,
      (eventInfo) => {
        setLastRealtimeEvent(eventInfo);
        void loadData(true);
      },
      (status) => {
        setRealtimeStatus(status);
      }
    );

    return () => {
      unsubscribe();
    };
  }, [couple?.id, loadData]);

  const partnerMember = useMemo(() => {
    if (!profile) return null;
    return members.find((m) => m.user_id !== profile.id && m.is_active) ?? null;
  }, [members, profile]);

  const refreshAll = useCallback(async () => {
    await loadData(true);
  }, [loadData]);

  const setAuthenticatedProfile = useCallback(
    async (newProfile: Profile | null) => {
      setProfile(newProfile);
      await loadData(true);
    },
    [loadData]
  );

  const signOut = useCallback(async () => {
    await logoutCurrentUser();
    setProfile(null);
    setCouple(null);
    setMembers([]);
    setInvitations([]);
    setTransactions([]);
    setBudgets([]);
    setSavingsGoals([]);
  }, []);

  const createWorkspace = useCallback(
    async (params: { name: string; anniversaryDate?: string }) => {
      const created = await createCoupleWorkspace(params);
      await loadData(true);
      return created;
    },
    [loadData]
  );

  const joinWorkspace = useCallback(
    async (code: string) => {
      const coupleId = await joinCoupleWithCode(code);
      await loadData(true);
      return coupleId;
    },
    [loadData]
  );

  const leaveWorkspace = useCallback(async () => {
    await leaveActiveCoupleWorkspace();
    await loadData(true);
  }, [loadData]);

  const createInvite = useCallback(
    async (params?: { invitedEmail?: string; expiresInDays?: number }) => {
      if (!couple) throw new Error("No active couple workspace.");
      const invite = await generateCoupleInvitation({
        coupleId: couple.id,
        invitedEmail: params?.invitedEmail,
        expiresInDays: params?.expiresInDays,
      });
      await loadData(true);
      return invite;
    },
    [couple, loadData]
  );

  const revokeInvite = useCallback(
    async (invitationId: string) => {
      if (!couple) throw new Error("No active couple workspace.");
      await revokeCoupleInvitation(couple.id, invitationId);
      await loadData(true);
    },
    [couple, loadData]
  );

  const addTransaction = useCallback(
    async (payload: {
      type: "income" | "expense";
      scope?: TransactionScope;
      amount: number;
      category_id: string;
      paid_by: string;
      description: string;
      occurred_on: string;
      wallet_name?: string;
    }) => {
      if (!couple) throw new Error("Please connect a couple workspace first.");
      const created = await createCoupleTransaction(couple.id, payload);
      await loadData(true);
      const isJoyTheme =
        typeof document !== "undefined" &&
        document.documentElement.getAttribute("data-design-theme") === "joy";
      if (!isJoyTheme) {
        const toastMsg =
          payload.scope === "personal"
            ? "🔒 Transaksi pribadi berhasil disimpan (rahasia & privat)!"
            : "✨ Transaksi bersama berhasil dicatat!";
        showToast(toastMsg, "success");
      }
      return created;
    },
    [couple, loadData, showToast]
  );


  const editTransaction = useCallback(
    async (
      transactionId: string,
      payload: {
        type: "income" | "expense";
        scope?: TransactionScope;
        amount: number;
        category_id: string;
        paid_by: string;
        description: string;
        occurred_on: string;
        wallet_name?: string;
      }
    ) => {
      if (!couple) throw new Error("No active couple workspace.");
      const updated = await updateCoupleTransaction(
        couple.id,
        transactionId,
        payload
      );
      await loadData(true);
      showToast("✏️ Perubahan transaksi berhasil disimpan!", "success");
      return updated;
    },
    [couple, loadData, showToast]
  );


  const removeTransaction = useCallback(
    async (transactionId: string) => {
      if (!couple) return;
      // Optimistic update: remove instantly from UI on first click!
      setTransactions((prev) => prev.filter((t) => t.id !== transactionId));
      try {
        await deleteCoupleTransaction(couple.id, transactionId);
        showToast("🗑️ Transaksi berhasil dihapus.", "info");
      } catch (err) {
        console.error("Failed to delete transaction:", err);
        showToast("⚠️ Gagal menghapus transaksi.", "error");
      } finally {
        await loadData(true);
      }
    },
    [couple, loadData, showToast]
  );

  const reactToTransaction = useCallback(
    async (transactionId: string, emoji: string) => {
      if (!couple || !profile) return;
      // Optimistic reaction toggle
      setTransactions((prev) =>
        prev.map((t) => {
          if (t.id !== transactionId) return t;
          const prevReactions = (t.reactions as Record<string, string>) || {};
          const nextReactions: Record<string, string> = { ...prevReactions };
          if (nextReactions[profile.id] === emoji) {
            delete nextReactions[profile.id];
          } else {
            nextReactions[profile.id] = emoji;
          }
          return { ...t, reactions: nextReactions };
        })
      );
      try {
        await toggleTransactionReaction(couple.id, transactionId, emoji);
      } catch (err) {
        console.error("Failed to react to transaction:", err);
      }
    },
    [couple, profile]
  );


  const addCategory = useCallback(
    async (payload: {
      name: string;
      type: "expense" | "income";
      icon: string;
      color: string;
    }) => {
      const activeCoupleId = couple?.id || "local-couple-workspace";
      const cat = await createCoupleCategory(activeCoupleId, payload);
      // Optimistic update
      setCategories((prev) => {
        const exists = prev.some((c) => c.id === cat.id);
        return exists ? prev.map((c) => (c.id === cat.id ? cat : c)) : [...prev, cat];
      });
      await loadData(true);
      showToast("✨ Kategori baru berhasil ditambahkan!", "success");
      return cat;
    },
    [couple, loadData, showToast]
  );


  const editCategory = useCallback(
    async (
      categoryId: string,
      updates: Partial<{
        name: string;
        type: "expense" | "income";
        icon: string;
        color: string;
      }>
    ) => {
      const activeCoupleId = couple?.id || "local-couple-workspace";
      const cat = await updateCoupleCategory(activeCoupleId, categoryId, updates);
      // Optimistic update
      setCategories((prev) =>
        prev.map((c) => (c.id === categoryId ? { ...c, ...updates, ...cat } : c))
      );
      await loadData(true);
      showToast("✏️ Kategori berhasil diperbarui!", "success");
      return cat;
    },
    [couple, loadData, showToast]
  );


  const removeCategory = useCallback(
    async (categoryId: string) => {
      const activeCoupleId = couple?.id || "local-couple-workspace";
      // Optimistic remove
      setCategories((prev) => prev.filter((c) => c.id !== categoryId));
      await deleteCoupleCategory(activeCoupleId, categoryId);
      await loadData(true);
      showToast("🗑️ Kategori berhasil dihapus.", "info");
    },
    [couple, loadData, showToast]
  );


  const saveBudget = useCallback(
    async (payload: {
      category_id: string | null;
      month_year: string;
      amount_limit: number;
    }) => {
      if (!couple) throw new Error("No active couple workspace.");
      const saved = await upsertCoupleBudget(couple.id, payload);
      await loadData(true);
      showToast("🎯 Limit budget bulanan berhasil disimpan!", "success");
      return saved;
    },
    [couple, loadData, showToast]
  );


  const removeBudget = useCallback(
    async (budgetId: string) => {
      if (!couple) throw new Error("No active couple workspace.");
      await deleteCoupleBudget(couple.id, budgetId);
      await loadData(true);
      showToast("🗑️ Budget berhasil dihapus.", "info");
    },
    [couple, loadData, showToast]
  );


  const addSavingsGoal = useCallback(
    async (payload: {
      name: string;
      target_amount: number;
      current_amount: number;
      target_date?: string;
      icon: string;
      color: string;
      notes?: string;
    }) => {
      if (!couple) throw new Error("No active couple workspace.");
      const goal = await createCoupleSavingsGoal(couple.id, payload);
      await loadData(true);
      showToast("🐷 Target impian cuan berhasil ditambahkan!", "success");
      return goal;
    },
    [couple, loadData, showToast]
  );


  const editSavingsGoal = useCallback(
    async (
      goalId: string,
      updates: Parameters<typeof updateCoupleSavingsGoal>[2],
      expectedUpdatedAt?: string
    ) => {
      if (!couple) throw new Error("No active couple workspace.");
      const goal = await updateCoupleSavingsGoal(couple.id, goalId, updates, expectedUpdatedAt);
      await loadData(true);
      return goal;
    },
    [couple, loadData]
  );

  const removeSavingsGoal = useCallback(
    async (goalId: string) => {
      if (!couple) throw new Error("No active couple workspace.");
      await deleteCoupleSavingsGoal(couple.id, goalId);
      await loadData(true);
    },
    [couple, loadData]
  );

  const saveDreamPlannerSettings = useCallback(
    async (
      updates: Pick<
        DreamPlannerSettings,
        "custom_presets" | "preset_overrides" | "hidden_preset_ids"
      >
    ) => {
      if (!couple) throw new Error("Hubungkan ruang pasangan terlebih dahulu.");
      const saved = await saveCoupleDreamPlannerSettings(couple.id, updates);
      setDreamPlannerSettings(saved);
      return saved;
    },
    [couple]
  );

  const saveProfile = useCallback(
    async (updates: {
      full_name: string;
      avatar_color: string;
      avatar_emoji: string;
    }) => {
      const updated = await updateUserProfile(updates);
      setProfile(updated);
      await loadData(true);
      return updated;
    },
    [loadData]
  );

  const saveCoupleDetails = useCallback(
    async (updates: { name: string; anniversary_date?: string | null }) => {
      if (!couple) throw new Error("No active couple workspace.");
      const updated = await updateCoupleDetails(couple.id, updates);
      setCouple(updated);
      await loadData(true);
      return updated;
    },
    [couple, loadData]
  );

  const value = useMemo<CoupleWorkspaceContextValue>(
    () => ({
      profile,
      couple,
      members,
      partnerMember,
      invitations,
      categories,
      transactions,
      budgets,
      savingsGoals,
      dreamPlannerSettings,
      selectedMonth,
      setSelectedMonth,
      isLoading,
      isRefreshing,
      error,
      realtimeStatus,
      lastRealtimeEvent,
      isLiveSupabase,
      isPrivacyMode,
      togglePrivacyMode,
      toast,
      showToast,
      hideToast,
      refreshAll,
      setAuthenticatedProfile,
      signOut,
      createWorkspace,
      joinWorkspace,
      leaveWorkspace,
      createInvite,
      revokeInvite,
      addTransaction,
      editTransaction,
      removeTransaction,
      reactToTransaction,
      addCategory,
      editCategory,
      removeCategory,
      saveBudget,
      removeBudget,
      addSavingsGoal,
      editSavingsGoal,
      removeSavingsGoal,
      saveDreamPlannerSettings,
      saveProfile,
      saveCoupleDetails,
    }),
    [
      profile,
      couple,
      members,
      partnerMember,
      invitations,
      categories,
      transactions,
      budgets,
      savingsGoals,
      dreamPlannerSettings,
      selectedMonth,
      isLoading,
      isRefreshing,
      error,
      realtimeStatus,
      lastRealtimeEvent,
      isLiveSupabase,
      isPrivacyMode,
      togglePrivacyMode,
      toast,
      showToast,
      hideToast,
      refreshAll,
      setAuthenticatedProfile,
      signOut,
      createWorkspace,
      joinWorkspace,
      leaveWorkspace,
      createInvite,
      revokeInvite,
      addTransaction,
      editTransaction,
      removeTransaction,
      reactToTransaction,
      addCategory,
      editCategory,
      removeCategory,
      saveBudget,
      removeBudget,
      addSavingsGoal,
      editSavingsGoal,
      removeSavingsGoal,
      saveDreamPlannerSettings,
      saveProfile,
      saveCoupleDetails,
    ]
  );

  // Sync today's per-account expense to the Android home screen widget from ANY page
  useEffect(() => {
    if (typeof window === "undefined" || !profile?.id || isLoading) return;
    const bridge = (
      window as Window & {
        MelodiAndroid?: {
          updateTodayWidget?: (amount: string, subtitle: string, badge: string) => void;
          updateWidgetFull?: (
            amount: string,
            subtitle: string,
            badge: string,
            monthExpense: string,
            monthNet: string
          ) => void;
        };
      }
    ).MelodiAndroid;
    if (!bridge?.updateTodayWidget && !bridge?.updateWidgetFull) return;

    const now = new Date();
    const todayStr = format(now, "yyyy-MM-dd");
    let todayExpense = 0;
    let todayCount = 0;
    for (const tx of transactions) {
      if (
        tx.type === "expense" &&
        tx.paid_by === profile.id &&
        tx.occurred_on?.startsWith(todayStr)
      ) {
        todayExpense += Math.round(Number(tx.amount) || 0);
        todayCount += 1;
      }
    }

    const moodText =
      todayExpense === 0
        ? "Belum jajan hari ini, hemat!"
        : todayExpense >= 500_000
        ? "Melewati batas harian!"
        : todayExpense >= 350_000
        ? "Mulai agak boros, rem ya!"
        : "Masih aman terkendali";

    const badge = `MELODI • ${format(now, "dd MMM").toUpperCase()}`;
    const subtitle =
      todayCount > 0 ? `${todayCount} transaksi • ${moodText}` : moodText;
    const amountFormatted = isPrivacyMode ? "Rp •••••••" : formatIDR(todayExpense);

    try {
      if (bridge.updateWidgetFull) {
        bridge.updateWidgetFull(amountFormatted, subtitle, badge, "Rp0", "Rp0");
      } else if (bridge.updateTodayWidget) {
        bridge.updateTodayWidget(amountFormatted, subtitle, badge);
      }
    } catch {
      // Ignore bridge errors
    }
  }, [transactions, profile?.id, isLoading, isPrivacyMode]);

  return (
    <CoupleWorkspaceContext.Provider value={value}>
      {children}
    </CoupleWorkspaceContext.Provider>
  );
}

export function useCoupleWorkspace(): CoupleWorkspaceContextValue {
  const ctx = useContext(CoupleWorkspaceContext);
  if (!ctx) {
    throw new Error(
      "useCoupleWorkspace must be used inside a <CoupleWorkspaceProvider>"
    );
  }
  return ctx;
}

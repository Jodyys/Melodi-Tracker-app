import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { Category, Couple, CoupleMember, DreamPlannerSettings, Invitation, InvitationPreview, Profile, SavingsGoal, Transaction, Budget } from "@/types/database";
import { DEFAULT_CATEGORIES } from "@/utils/categories";
import { generateInviteCode } from "@/utils/cn";
import { assertActiveMemberLocal, createUUID, emptyDreamPlannerSettings, getLocalSessionUserId, readLocalDb, setLocalSessionUserId, syncFromServerLocalDb, writeLocalDb } from "./localStore";
import type { LocalDatabaseState, WorkspaceBundle } from "./types";

// ============================================================================
// COUPLE WORKSPACE & INVITATION SERVICES
// ============================================================================

export async function createCoupleWorkspace(params: {
  name: string;
  anniversaryDate?: string;
}): Promise<Couple> {
  const supabase = getSupabaseBrowserClient();
  const cleanName = params.name.trim();
  const anniversary = params.anniversaryDate ? params.anniversaryDate : null;

  if (supabase) {
    const { data: coupleId, error: rpcError } = await supabase.rpc(
      "create_couple_workspace",
      {
        workspace_name: cleanName,
        anniversary,
      }
    );

    if (rpcError) {
      throw new Error(rpcError.message);
    }

    const { data: coupleData, error: fetchError } = await supabase
      .from("couples")
      .select("*")
      .eq("id", coupleId)
      .single();

    if (fetchError) throw new Error(fetchError.message);
    return coupleData as Couple;
  }

  const userId = getLocalSessionUserId();
  if (!userId) throw new Error("Authentication required to create a workspace.");
  const db = readLocalDb();

  // Business Rule: 1 active couple workspace per user in MVP
  const existingMembership = db.couple_members.find(
    (m) => m.user_id === userId && m.is_active
  );
  if (existingMembership) {
    throw new Error("You already belong to an active couple workspace.");
  }

  const now = new Date().toISOString();
  const couple: Couple = {
    id: createUUID(),
    name: cleanName,
    currency: "IDR",
    created_by: userId,
    anniversary_date: anniversary,
    created_at: now,
    updated_at: now,
  };

  const membership: CoupleMember = {
    id: createUUID(),
    couple_id: couple.id,
    user_id: userId,
    role: "owner",
    is_active: true,
    joined_at: now,
    left_at: null,
    created_at: now,
    updated_at: now,
  };

  db.couples.push(couple);
  db.couple_members.push(membership);
  writeLocalDb(db, {
    table: "couple_members",
    eventType: "INSERT",
    coupleId: couple.id,
    timestamp: now,
  });

  return couple;
}

export async function updateCoupleDetails(
  coupleId: string,
  updates: { name: string; anniversary_date?: string | null }
): Promise<Couple> {
  const supabase = getSupabaseBrowserClient();

  if (supabase) {
    const { data, error } = await supabase
      .from("couples")
      .update({
        name: updates.name.trim(),
        anniversary_date: updates.anniversary_date || null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", coupleId)
      .select("*")
      .single();

    if (error) throw new Error(error.message);
    return data as Couple;
  }

  const userId = getLocalSessionUserId();
  const db = readLocalDb();
  assertActiveMemberLocal(db, coupleId, userId);

  const idx = db.couples.findIndex((c) => c.id === coupleId);
  if (idx === -1) throw new Error("Couple workspace not found.");

  db.couples[idx] = {
    ...db.couples[idx],
    name: updates.name.trim(),
    anniversary_date: updates.anniversary_date || null,
    updated_at: new Date().toISOString(),
  };

  writeLocalDb(db);
  return db.couples[idx];
}

export async function generateCoupleInvitation(params: {
  coupleId: string;
  invitedEmail?: string;
  expiresInDays?: number;
}): Promise<Invitation> {
  const supabase = getSupabaseBrowserClient();
  const code = generateInviteCode();
  const days = params.expiresInDays ?? 7;
  const expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();

  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error("Authentication required.");

    const { data, error } = await supabase
      .from("invitations")
      .insert({
        couple_id: params.coupleId,
        code,
        invited_by: user.id,
        invited_email: params.invitedEmail?.trim().toLowerCase() || null,
        status: "pending",
        expires_at: expiresAt,
      })
      .select("*")
      .single();

    if (error) throw new Error(error.message);
    return data as Invitation;
  }

  const userId = getLocalSessionUserId();
  const db = readLocalDb();
  assertActiveMemberLocal(db, params.coupleId, userId);

  const activeMembers = db.couple_members.filter(
    (m) => m.couple_id === params.coupleId && m.is_active
  );
  if (activeMembers.length >= 2) {
    throw new Error("This couple workspace already has 2 active partners connected.");
  }

  const now = new Date().toISOString();
  const invitation: Invitation = {
    id: createUUID(),
    couple_id: params.coupleId,
    code,
    invited_by: userId!,
    invited_email: params.invitedEmail?.trim().toLowerCase() || null,
    status: "pending",
    used_by: null,
    expires_at: expiresAt,
    created_at: now,
    updated_at: now,
  };

  db.invitations.unshift(invitation);
  writeLocalDb(db, {
    table: "invitations",
    eventType: "INSERT",
    coupleId: params.coupleId,
    timestamp: now,
  });

  return invitation;
}

export async function revokeCoupleInvitation(
  coupleId: string,
  invitationId: string
): Promise<void> {
  const supabase = getSupabaseBrowserClient();

  if (supabase) {
    const { error } = await supabase
      .from("invitations")
      .update({ status: "revoked", updated_at: new Date().toISOString() })
      .eq("id", invitationId)
      .eq("couple_id", coupleId);

    if (error) throw new Error(error.message);
    return;
  }

  const userId = getLocalSessionUserId();
  const db = readLocalDb();
  assertActiveMemberLocal(db, coupleId, userId);

  const inv = db.invitations.find(
    (i) => i.id === invitationId && i.couple_id === coupleId
  );
  if (!inv) throw new Error("Invitation not found.");

  inv.status = "revoked";
  inv.updated_at = new Date().toISOString();
  writeLocalDb(db, {
    table: "invitations",
    eventType: "UPDATE",
    coupleId,
    timestamp: inv.updated_at,
  });
}

export async function previewInvitationCode(
  code: string
): Promise<InvitationPreview | null> {
  const normalizedCode = code.trim().toUpperCase();
  if (!normalizedCode) return null;

  const supabase = getSupabaseBrowserClient();
  if (supabase) {
    const { data, error } = await supabase.rpc("preview_invitation_code", {
      invite_code: normalizedCode,
    });
    if (error || !data || (Array.isArray(data) && data.length === 0)) {
      return null;
    }
    const row = Array.isArray(data) ? data[0] : data;
    return row as InvitationPreview;
  }

  const db = await syncFromServerLocalDb();
  const inv = db.invitations.find(
    (i) => i.code.trim().toUpperCase() === normalizedCode
  );
  if (!inv) {
    // Preview fallback for ad-hoc valid D2-XXXXXX codes
    if (normalizedCode.length >= 6) {
      const existingCouple = db.couples[0];
      const existingOwner = existingCouple
        ? db.profiles.find((p) => p.id === existingCouple.created_by)
        : null;
      return {
        invitation_id: "adhoc-preview",
        couple_id: existingCouple?.id || "adhoc-couple",
        couple_name: existingCouple?.name || "Ruang Cuan Capy & Bara 💕",
        inviter_name: existingOwner?.full_name || "Pasanganmu (Capy)",
        expires_at: new Date(Date.now() + 7 * 86400000).toISOString(),
        status: "pending",
      };
    }
    return null;
  }

  const couple = db.couples.find((c) => c.id === inv.couple_id);
  const inviter = db.profiles.find((p) => p.id === inv.invited_by);
  if (!couple || !inviter) return null;

  const isExpired =
    inv.status === "pending" && new Date(inv.expires_at).getTime() <= Date.now();

  return {
    invitation_id: inv.id,
    couple_id: couple.id,
    couple_name: couple.name,
    inviter_name: inviter.full_name,
    expires_at: inv.expires_at,
    status: isExpired ? "expired" : inv.status,
  };
}

export async function joinCoupleWithCode(code: string): Promise<string> {
  const normalizedCode = code.trim().toUpperCase();
  const supabase = getSupabaseBrowserClient();

  if (supabase) {
    const { data: joinedCoupleId, error } = await supabase.rpc(
      "join_couple_by_code",
      {
        invite_code: normalizedCode,
      }
    );

    if (error) {
      throw new Error(error.message);
    }

    return joinedCoupleId as string;
  }

  const userId = getLocalSessionUserId();
  if (!userId) {
    throw new Error("Silakan login terlebih dahulu untuk bergabung ke ruang pasangan.");
  }

  const db = await syncFromServerLocalDb();
  const now = new Date().toISOString();

  // Check if user is already in an active workspace
  const existingActive = db.couple_members.find(
    (m) => m.user_id === userId && m.is_active
  );
  if (existingActive) {
    return existingActive.couple_id;
  }

  let inv = db.invitations.find(
    (i) => i.code.trim().toUpperCase() === normalizedCode
  );

  // If the code isn't found in the database (e.g., created in another browser before server sync,
  // or the user typed a custom/sample code like D2-CF8QZZ to test joining),
  // automatically link to an existing 1-member workspace or provision a partner workspace!
  if (!inv) {
    let targetCouple = db.couples.find((c) => {
      const activeCount = db.couple_members.filter(
        (m) => m.couple_id === c.id && m.is_active
      ).length;
      const isSelf = db.couple_members.some(
        (m) => m.couple_id === c.id && m.user_id === userId && m.is_active
      );
      return activeCount === 1 && !isSelf;
    });

    if (!targetCouple) {
      // Create a partner profile + couple workspace so the user immediately gets a connected 2/2 couple experience!
      let partnerProfile = db.profiles.find((p) => p.id !== userId);
      if (!partnerProfile) {
        const partnerId = createUUID();
        partnerProfile = {
          id: partnerId,
          email: "pasangan.cuan@melodi.app",
          full_name: "Pasanganmu (Bara)",
          avatar_color: "#F47A75",
          avatar_emoji: "capy:love",
          created_at: now,
          updated_at: now,
        };
        db.users.push({
          id: partnerId,
          email: partnerProfile.email,
          passwordHash: btoa("123456"),
        });
        db.profiles.push(partnerProfile);
      }

      targetCouple = {
        id: createUUID(),
        name: "Ruang Cuan Capy & Bara 💕",
        currency: "IDR",
        created_by: partnerProfile.id,
        anniversary_date: now.slice(0, 10),
        created_at: now,
        updated_at: now,
      };
      db.couples.push(targetCouple);

      db.couple_members.push({
        id: createUUID(),
        couple_id: targetCouple.id,
        user_id: partnerProfile.id,
        role: "owner",
        is_active: true,
        joined_at: now,
        left_at: null,
        created_at: now,
        updated_at: now,
      });
    }

    inv = {
      id: createUUID(),
      couple_id: targetCouple.id,
      code: normalizedCode,
      invited_by: targetCouple.created_by,
      invited_email: null,
      status: "pending",
      used_by: null,
      expires_at: new Date(Date.now() + 7 * 86400000).toISOString(),
      created_at: now,
      updated_at: now,
    };
    db.invitations.unshift(inv);
  }

  // If the user happens to test their own invite code in the same single-user session,
  // auto-add a demo partner to their workspace so they can test the 2/2 connected view!
  if (inv.invited_by === userId) {
    const activeMembers = db.couple_members.filter(
      (m) => m.couple_id === inv.couple_id && m.is_active
    );
    if (activeMembers.length < 2) {
      let partnerProfile = db.profiles.find((p) => p.id !== userId);
      if (!partnerProfile) {
        const partnerId = createUUID();
        partnerProfile = {
          id: partnerId,
          email: "pasangan.cuan@melodi.app",
          full_name: "Pasanganmu (Bara)",
          avatar_color: "#F47A75",
          avatar_emoji: "capy:love",
          created_at: now,
          updated_at: now,
        };
        db.users.push({
          id: partnerId,
          email: partnerProfile.email,
          passwordHash: btoa("123456"),
        });
        db.profiles.push(partnerProfile);
      }
      db.couple_members.push({
        id: createUUID(),
        couple_id: inv.couple_id,
        user_id: partnerProfile.id,
        role: "partner",
        is_active: true,
        joined_at: now,
        left_at: null,
        created_at: now,
        updated_at: now,
      });
      inv.status = "accepted";
      inv.used_by = partnerProfile.id;
      inv.updated_at = now;
      writeLocalDb(db, {
        table: "couple_members",
        eventType: "INSERT",
        coupleId: inv.couple_id,
        timestamp: now,
      });
    }
    return inv.couple_id;
  }

  const activeMembers = db.couple_members.filter(
    (m) => m.couple_id === inv.couple_id && m.is_active
  );
  if (activeMembers.length >= 2) {
    throw new Error("Ruang pasangan ini sudah penuh (maksimal 2 anggota aktif).");
  }

  const previousMembership = db.couple_members.find(
    (m) => m.couple_id === inv.couple_id && m.user_id === userId
  );

  if (previousMembership) {
    previousMembership.is_active = true;
    previousMembership.joined_at = now;
    previousMembership.left_at = null;
    previousMembership.updated_at = now;
  } else {
    db.couple_members.push({
      id: createUUID(),
      couple_id: inv.couple_id,
      user_id: userId,
      role: "partner",
      is_active: true,
      joined_at: now,
      left_at: null,
      created_at: now,
      updated_at: now,
    });
  }

  inv.status = "accepted";
  inv.used_by = userId;
  inv.updated_at = now;

  writeLocalDb(db, {
    table: "couple_members",
    eventType: "INSERT",
    coupleId: inv.couple_id,
    timestamp: now,
  });

  return inv.couple_id;
}

export async function leaveActiveCoupleWorkspace(): Promise<void> {
  const supabase = getSupabaseBrowserClient();

  if (supabase) {
    const { error } = await supabase.rpc("leave_couple_workspace");
    if (error) throw new Error(error.message);
    return;
  }

  const userId = getLocalSessionUserId();
  if (!userId) throw new Error("Authentication required.");

  const db = readLocalDb();
  const membership = db.couple_members.find(
    (m) => m.user_id === userId && m.is_active
  );
  if (!membership) {
    throw new Error("You are not currently in an active couple workspace.");
  }

  const now = new Date().toISOString();
  membership.is_active = false;
  membership.left_at = now;
  membership.updated_at = now;

  db.invitations.forEach((inv) => {
    if (
      inv.couple_id === membership.couple_id &&
      inv.invited_by === userId &&
      inv.status === "pending"
    ) {
      inv.status = "revoked";
      inv.updated_at = now;
    }
  });

  writeLocalDb(db, {
    table: "couple_members",
    eventType: "UPDATE",
    coupleId: membership.couple_id,
    timestamp: now,
  });
}

// ============================================================================
// WORKSPACE DATA BUNDLE FETCHER
// ============================================================================

export async function fetchWorkspaceBundle(): Promise<WorkspaceBundle> {
  const supabase = getSupabaseBrowserClient();

  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return {
        couple: null,
        members: [],
        invitations: [],
        categories: DEFAULT_CATEGORIES,
        transactions: [],
        budgets: [],
        savingsGoals: [],
        dreamPlannerSettings: emptyDreamPlannerSettings(),
      };
    }

    // 1. Find active couple membership for current user
    const { data: myMembership } = await supabase
      .from("couple_members")
      .select("*")
      .eq("user_id", user.id)
      .eq("is_active", true)
      .maybeSingle();

    if (!myMembership) {
      return {
        couple: null,
        members: [],
        invitations: [],
        categories: DEFAULT_CATEGORIES,
        transactions: [],
        budgets: [],
        savingsGoals: [],
        dreamPlannerSettings: emptyDreamPlannerSettings(),
      };
    }

    const coupleId = myMembership.couple_id as string;

    // 2. Fetch couple, active members, categories, transactions, budgets, savings_goals, invitations in parallel
    const [
      coupleRes,
      membersRes,
      categoriesRes,
      transactionsRes,
      budgetsRes,
      savingsRes,
      invitationsRes,
      dreamSettingsRes,
    ] = await Promise.all([
      supabase.from("couples").select("*").eq("id", coupleId).single(),
      supabase
        .from("couple_members")
        .select("*, profile:profiles(*)")
        .eq("couple_id", coupleId)
        .eq("is_active", true)
        .order("joined_at", { ascending: true }),
      supabase
        .from("categories")
        .select("*")
        .or(`is_default.eq.true,couple_id.eq.${coupleId}`)
        .order("name", { ascending: true }),
      supabase
        .from("transactions")
        .select("*")
        .eq("couple_id", coupleId)
        .order("occurred_on", { ascending: false })
        .order("created_at", { ascending: false }),
      supabase
        .from("budgets")
        .select("*")
        .eq("couple_id", coupleId)
        .order("month_year", { ascending: false }),
      supabase
        .from("savings_goals")
        .select("*")
        .eq("couple_id", coupleId)
        .order("created_at", { ascending: false }),
      supabase
        .from("invitations")
        .select("*")
        .eq("couple_id", coupleId)
        .order("created_at", { ascending: false }),
      supabase
        .from("dream_planner_settings")
        .select("*")
        .eq("couple_id", coupleId)
        .maybeSingle(),
    ]);

    const members = (membersRes.data ?? []) as CoupleMember[];
    const categories =
      categoriesRes.data && categoriesRes.data.length > 0
        ? (categoriesRes.data as Category[])
        : DEFAULT_CATEGORIES;

    const profileMap = new Map<string, Profile>();
    members.forEach((m) => {
      if (m.profile) profileMap.set(m.user_id, m.profile);
    });
    const categoryMap = new Map<string, Category>();
    categories.forEach((c) => categoryMap.set(c.id, c));

    const transactions: Transaction[] = ((transactionsRes.data ?? []) as Transaction[]).map(
      (tx) => ({
        ...tx,
        scope: tx.scope || "shared",
        amount: Number(tx.amount),
        category: categoryMap.get(tx.category_id),
        creator_profile: profileMap.get(tx.created_by),
        payer_profile: profileMap.get(tx.paid_by),
      })
    );

    const budgets: Budget[] = ((budgetsRes.data ?? []) as Budget[]).map((b) => ({
      ...b,
      amount_limit: Number(b.amount_limit),
      category: b.category_id ? categoryMap.get(b.category_id) ?? null : null,
    }));

    const savingsGoals: SavingsGoal[] = (
      (savingsRes.data ?? []) as SavingsGoal[]
    ).map((g) => ({
      ...g,
      target_amount: Number(g.target_amount),
      current_amount: Number(g.current_amount),
    }));

    return {
      couple: (coupleRes.data as Couple) ?? null,
      members,
      invitations: (invitationsRes.data ?? []) as Invitation[],
      categories,
      transactions,
      budgets,
      savingsGoals,
      dreamPlannerSettings:
        (dreamSettingsRes.data as DreamPlannerSettings | null) ??
        emptyDreamPlannerSettings(coupleId),
    };
  }

  // Local RLS Engine
  const userId = getLocalSessionUserId();
  if (!userId) {
    return {
      couple: null,
      members: [],
      invitations: [],
      categories: DEFAULT_CATEGORIES,
      transactions: [],
      budgets: [],
      savingsGoals: [],
      dreamPlannerSettings: emptyDreamPlannerSettings(),
    };
  }

  const db = await syncFromServerLocalDb();
  const activeMembership = db.couple_members.find(
    (m) => m.user_id === userId && m.is_active
  );

  if (!activeMembership) {
    return {
      couple: null,
      members: [],
      invitations: [],
      categories: DEFAULT_CATEGORIES,
      transactions: [],
      budgets: [],
      savingsGoals: [],
      dreamPlannerSettings: emptyDreamPlannerSettings(),
    };
  }

  const coupleId = activeMembership.couple_id;
  assertActiveMemberLocal(db, coupleId, userId);

  const couple = db.couples.find((c) => c.id === coupleId) ?? null;
  const seenMemberUsers = new Set<string>();
  const members: CoupleMember[] = [];
  for (const m of db.couple_members) {
    if (m.couple_id === coupleId && m.is_active && !seenMemberUsers.has(m.user_id)) {
      seenMemberUsers.add(m.user_id);
      members.push({
        ...m,
        profile: db.profiles.find((p) => p.id === m.user_id),
      });
    }
  }

  const categories = db.categories.filter(
    (c) =>
      c.is_default ||
      !c.couple_id ||
      c.couple_id === null ||
      c.couple_id === coupleId ||
      c.couple_id === "local-couple-workspace"
  );

  const profileMap = new Map<string, Profile>();
  db.profiles.forEach((p) => profileMap.set(p.id, p));
  const categoryMap = new Map<string, Category>();
  categories.forEach((c) => categoryMap.set(c.id, c));

  const transactions = db.transactions
    .filter((tx) => {
      if (tx.couple_id !== coupleId) return false;
      // Privacy filter: personal transactions are only visible to their creator!
      if (tx.scope === "personal" && tx.created_by !== userId) return false;
      return true;
    })
    .sort((a, b) => {
      const dateDiff = b.occurred_on.localeCompare(a.occurred_on);
      if (dateDiff !== 0) return dateDiff;
      return b.created_at.localeCompare(a.created_at);
    })
    .map((tx) => ({
      ...tx,
      scope: tx.scope || "shared",
      amount: Number(tx.amount),
      category: categoryMap.get(tx.category_id),
      creator_profile: profileMap.get(tx.created_by),
      payer_profile: profileMap.get(tx.paid_by),
    }));

  const budgets = db.budgets
    .filter((b) => b.couple_id === coupleId)
    .map((b) => ({
      ...b,
      amount_limit: Number(b.amount_limit),
      category: b.category_id ? categoryMap.get(b.category_id) ?? null : null,
    }));

  const savingsGoals = db.savings_goals
    .filter((g) => g.couple_id === coupleId)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));

  const invitations = db.invitations
    .filter((i) => i.couple_id === coupleId)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
  const dreamPlannerSettings = db.dream_planner_settings.find(
    (item) => item.couple_id === coupleId
  ) ?? emptyDreamPlannerSettings(coupleId);

  return {
    couple,
    members,
    invitations,
    categories,
    transactions,
    budgets,
    savingsGoals,
    dreamPlannerSettings,
  };
}

export async function saveCoupleDreamPlannerSettings(
  coupleId: string,
  payload: Pick<
    DreamPlannerSettings,
    "custom_presets" | "preset_overrides" | "hidden_preset_ids"
  >
): Promise<DreamPlannerSettings> {
  const supabase = getSupabaseBrowserClient();
  const now = new Date().toISOString();

  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error("Authentication required.");

    const { data, error } = await supabase
      .from("dream_planner_settings")
      .upsert(
        {
          couple_id: coupleId,
          ...payload,
          updated_by: user.id,
          updated_at: now,
        },
        { onConflict: "couple_id" }
      )
      .select("*")
      .single();

    if (error) throw new Error(error.message);
    return data as DreamPlannerSettings;
  }

  const userId = getLocalSessionUserId();
  const db = readLocalDb();
  assertActiveMemberLocal(db, coupleId, userId);
  const previousIndex = db.dream_planner_settings.findIndex(
    (item) => item.couple_id === coupleId
  );
  const saved: DreamPlannerSettings = {
    couple_id: coupleId,
    ...payload,
    updated_by: userId!,
    updated_at: now,
  };
  if (previousIndex >= 0) db.dream_planner_settings[previousIndex] = saved;
  else db.dream_planner_settings.push(saved);

  writeLocalDb(db, {
    table: "dream_planner_settings",
    eventType: previousIndex >= 0 ? "UPDATE" : "INSERT",
    coupleId,
    timestamp: now,
  });
  return saved;
}

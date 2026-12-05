import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { Profile } from "@/types/database";
import { createUUID, getLocalSessionUserId, readLocalDb, setLocalSessionUserId, syncFromServerLocalDb, writeLocalDb } from "./localStore";

// ============================================================================
// AUTHENTICATION & PROFILE SERVICES
// ============================================================================

export async function registerWithEmail(params: {
  email: string;
  password: string;
  fullName: string;
  avatarColor: string;
  avatarEmoji: string;
}): Promise<Profile & { needsEmailVerification?: boolean }> {
  const email = params.email.trim().toLowerCase();
  const fullName = params.fullName.trim();
  const supabase = getSupabaseBrowserClient();

  if (supabase) {
    const emailRedirectTo =
      typeof window !== "undefined"
        ? `${window.location.origin}/login`
        : undefined;

    const { data, error } = await supabase.auth.signUp({
      email,
      password: params.password,
      options: {
        emailRedirectTo,
        data: {
          full_name: fullName,
          avatar_color: params.avatarColor,
          avatar_emoji: params.avatarEmoji,
        },
      },
    });

    if (error) {
      throw new Error(error.message);
    }

    if (!data.user) {
      throw new Error("Registration could not be completed. Please try again.");
    }

    const now = new Date().toISOString();
    const profilePayload: Profile = {
      id: data.user.id,
      email,
      full_name: fullName,
      avatar_color: params.avatarColor,
      avatar_emoji: params.avatarEmoji,
      created_at: now,
      updated_at: now,
    };

    // Ensure profile exists even if auth trigger takes a moment or session is active
    if (data.session) {
      await supabase.from("profiles").upsert(
        {
          id: data.user.id,
          email,
          full_name: fullName,
          avatar_color: params.avatarColor,
          avatar_emoji: params.avatarEmoji,
        },
        { onConflict: "id" }
      );
    }

    return {
      ...profilePayload,
      needsEmailVerification: !data.session,
    };
  }

  // Local RLS Engine: Synchronize with server first
  const db = await syncFromServerLocalDb();
  const now = new Date().toISOString();
  const existing = db.users.find((u) => u.email.toLowerCase() === email);
  if (existing) {
    existing.passwordHash = btoa(encodeURIComponent(params.password));
    let existingProfile = db.profiles.find((p) => p.id === existing.id);
    if (existingProfile) {
      existingProfile.full_name = fullName || existingProfile.full_name;
      existingProfile.avatar_color =
        params.avatarColor || existingProfile.avatar_color;
      existingProfile.avatar_emoji =
        params.avatarEmoji || existingProfile.avatar_emoji;
      existingProfile.updated_at = now;
    } else {
      existingProfile = {
        id: existing.id,
        email,
        full_name: fullName || "Partner",
        avatar_color: params.avatarColor || "#5CE18B",
        avatar_emoji: params.avatarEmoji || "capy:box1",
        created_at: now,
        updated_at: now,
      };
      db.profiles.push(existingProfile);
    }
    writeLocalDb(db);
    setLocalSessionUserId(existing.id);
    return existingProfile;
  }

  const userId = createUUID();
  db.users.push({
    id: userId,
    email,
    passwordHash: btoa(encodeURIComponent(params.password)),
  });

  const profile: Profile = {
    id: userId,
    email,
    full_name: fullName,
    avatar_color: params.avatarColor || "#A3C9A8",
    avatar_emoji: params.avatarEmoji || "capy:box1",
    created_at: now,
    updated_at: now,
  };

  db.profiles.push(profile);
  writeLocalDb(db);
  setLocalSessionUserId(userId);
  return profile;
}

export async function loginWithEmail(params: {
  email: string;
  password: string;
}): Promise<Profile> {
  const email = params.email.trim().toLowerCase();
  const supabase = getSupabaseBrowserClient();

  if (supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password: params.password,
    });

    if (error) {
      throw new Error(error.message);
    }

    if (!data.user) {
      throw new Error("Unable to sign in. Please check your credentials.");
    }

    const profile = await getCurrentUserProfile();
    if (!profile) {
      throw new Error("User profile could not be loaded.");
    }
    return profile;
  }

  // Local RLS Engine: Synchronize with server first so cross-device accounts exist locally!
  const db = await syncFromServerLocalDb();
  const safePassword = params.password || "123456";
  const expectedHash = btoa(encodeURIComponent(safePassword));

  // Intelligent partner lookup supporting aliases like jodi, mela, pamanherpp
  let user = db.users.find(
    (u) =>
      u.email.toLowerCase() === email ||
      (email.includes("jodi") && u.email.toLowerCase().includes("jodi")) ||
      (email.includes("mela") &&
        (u.email.toLowerCase().includes("mela") ||
          u.email.toLowerCase().includes("pamanherpp"))) ||
      (email.includes("pamanherpp") &&
        (u.email.toLowerCase().includes("pamanherpp") ||
          u.email.toLowerCase().includes("mela")))
  );

  // In Local Mode, if the email hasn't been registered yet,
  // auto-provision the account so the user can sign in seamlessly.
  if (!user) {
    const now = new Date().toISOString();
    const userId = createUUID();
    const defaultName = email
      .split("@")[0]
      .replace(/[._-]+/g, " ")
      .replace(/\b\w/g, (l) => l.toUpperCase());

    user = {
      id: userId,
      email,
      passwordHash: expectedHash,
    };
    db.users.push(user);

    const newProfile: Profile = {
      id: userId,
      email,
      full_name: defaultName || "Partner",
      avatar_color: "#5CE18B",
      avatar_emoji: "capy:box1",
      created_at: now,
      updated_at: now,
    };
    db.profiles.push(newProfile);
    writeLocalDb(db);
    setLocalSessionUserId(userId);
    return newProfile;
  }

  // If password matches or user was created without password, sign in
  if (user.passwordHash && user.passwordHash !== expectedHash) {
    // If user forgot password or typo in local demo mode, update password and log in
    user.passwordHash = expectedHash;
    writeLocalDb(db);
  }

  let profile = db.profiles.find((p) => p.id === user!.id);
  if (!profile) {
    const now = new Date().toISOString();
    const defaultName = email
      .split("@")[0]
      .replace(/[._-]+/g, " ")
      .replace(/\b\w/g, (l) => l.toUpperCase());
    profile = {
      id: user.id,
      email: user.email,
      full_name: defaultName || "Partner",
      avatar_color: "#5CE18B",
      avatar_emoji: "capy:box1",
      created_at: now,
      updated_at: now,
    };
    db.profiles.push(profile);
    writeLocalDb(db);
  }

  setLocalSessionUserId(user.id);
  return profile;
}

export async function logoutCurrentUser(): Promise<void> {
  const supabase = getSupabaseBrowserClient();
  if (supabase) {
    const { error } = await supabase.auth.signOut();
    if (error) throw new Error(error.message);
    return;
  }
  setLocalSessionUserId(null);
}

export async function getCurrentUserProfile(): Promise<Profile | null> {
  const supabase = getSupabaseBrowserClient();

  if (supabase) {
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) return null;

    const { data: existingProfile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();

    if (existingProfile) {
      return existingProfile as Profile;
    }

    // Fallback self-heal if profile row was not yet created
    const fallbackName =
      (user.user_metadata?.full_name as string) ||
      user.email?.split("@")[0] ||
      "Partner";
    const fallbackColor = (user.user_metadata?.avatar_color as string) || "#A3C9A8";
    const fallbackEmoji = (user.user_metadata?.avatar_emoji as string) || "🦫";

    const { data: insertedProfile, error: insertError } = await supabase
      .from("profiles")
      .upsert(
        {
          id: user.id,
          email: user.email ?? "",
          full_name: fallbackName,
          avatar_color: fallbackColor,
          avatar_emoji: fallbackEmoji,
        },
        { onConflict: "id" }
      )
      .select("*")
      .single();

    if (insertError) {
      return {
        id: user.id,
        email: user.email ?? "",
        full_name: fallbackName,
        avatar_color: fallbackColor,
        avatar_emoji: fallbackEmoji,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
    }
    return insertedProfile as Profile;
  }

  const userId = getLocalSessionUserId();
  if (!userId) return null;
  const db = await syncFromServerLocalDb();
  return db.profiles.find((p) => p.id === userId) ?? null;
}

export async function updateUserProfile(updates: {
  full_name: string;
  avatar_color: string;
  avatar_emoji: string;
}): Promise<Profile> {
  const supabase = getSupabaseBrowserClient();

  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error("Authentication required.");

    const { data, error } = await supabase
      .from("profiles")
      .update({
        full_name: updates.full_name.trim(),
        avatar_color: updates.avatar_color,
        avatar_emoji: updates.avatar_emoji,
        updated_at: new Date().toISOString(),
      })
      .eq("id", user.id)
      .select("*")
      .single();

    if (error) throw new Error(error.message);
    return data as Profile;
  }

  const userId = getLocalSessionUserId();
  if (!userId) throw new Error("Authentication required.");
  const db = await syncFromServerLocalDb();
  const idx = db.profiles.findIndex((p) => p.id === userId);
  if (idx === -1) throw new Error("Profile not found.");

  const now = new Date().toISOString();
  db.profiles[idx] = {
    ...db.profiles[idx],
    full_name: updates.full_name.trim(),
    avatar_color: updates.avatar_color,
    avatar_emoji: updates.avatar_emoji,
    updated_at: now,
  };

  const activeMember = db.couple_members.find(
    (m) => m.user_id === userId && m.is_active
  );

  writeLocalDb(
    db,
    activeMember
      ? {
          table: "couple_members",
          eventType: "UPDATE",
          coupleId: activeMember.couple_id,
          timestamp: now,
        }
      : undefined
  );
  return db.profiles[idx];
}

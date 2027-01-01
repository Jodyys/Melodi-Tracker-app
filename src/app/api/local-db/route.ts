import { NextRequest, NextResponse } from "next/server";
import type { LocalDatabaseState } from "@/services/melodiService";
import fs from "fs";
import path from "path";

const DB_FILE_PATH = path.join(process.env.MELODI_DATA_DIR || process.cwd(), ".melodi-local-db.json");

export const dynamic = "force-dynamic";

function isLocalDbDisabled(): boolean {
  const hasSupabase =
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  return (
    process.env.NODE_ENV === "production" ||
    hasSupabase ||
    process.env.VERCEL === "1"
  );
}

function readDiskDb(): LocalDatabaseState {
  if (!fs.existsSync(DB_FILE_PATH)) {
    return {
      users: [],
      profiles: [],
      couples: [],
      couple_members: [],
      categories: [],
      transactions: [],
      budgets: [],
      savings_goals: [],
      dream_planner_settings: [],
      invitations: [],
    };
  }
  try {
    return JSON.parse(fs.readFileSync(DB_FILE_PATH, "utf-8"));
  } catch {
    return {
      users: [],
      profiles: [],
      couples: [],
      couple_members: [],
      categories: [],
      transactions: [],
      budgets: [],
      savings_goals: [],
      dream_planner_settings: [],
      invitations: [],
    };
  }
}

function writeDiskDb(db: LocalDatabaseState) {
  fs.writeFileSync(DB_FILE_PATH, JSON.stringify(db, null, 2), "utf-8");
}

function mergeLists<T extends { id: string; updated_at?: string }>(
  existing: T[] = [],
  incoming: T[] = []
): T[] {
  const map = new Map<string, T>();
  for (const item of existing) {
    if (item && item.id) map.set(item.id, item);
  }
  for (const item of incoming) {
    if (item && item.id) {
      const prev = map.get(item.id);
      if (!prev) {
        map.set(item.id, item);
      } else {
        const prevTime = prev.updated_at ? new Date(prev.updated_at).getTime() : 0;
        const nextTime = item.updated_at ? new Date(item.updated_at).getTime() : 0;
        if (nextTime >= prevTime) {
          map.set(item.id, item);
        }
      }
    }
  }
  return Array.from(map.values());
}

function mergeCoupleMembers<T extends { couple_id: string; user_id: string }>(
  existing: T[] = [],
  incoming: T[] = []
): T[] {
  const map = new Map<string, T>();
  for (const item of existing) {
    if (item && item.couple_id && item.user_id) {
      map.set(`${item.couple_id}:${item.user_id}`, item);
    }
  }
  for (const item of incoming) {
    if (item && item.couple_id && item.user_id) {
      map.set(`${item.couple_id}:${item.user_id}`, item);
    }
  }
  return Array.from(map.values());
}

function mergeDreamPlannerSettings<T extends { couple_id: string; updated_at?: string }>(
  existing: T[] = [],
  incoming: T[] = []
): T[] {
  const map = new Map<string, T>();
  for (const item of [...existing, ...incoming]) {
    if (!item?.couple_id) continue;
    const previous = map.get(item.couple_id);
    if (!previous || (item.updated_at || "") >= (previous.updated_at || "")) {
      map.set(item.couple_id, item);
    }
  }
  return Array.from(map.values());
}

export async function GET() {
  if (isLocalDbDisabled()) {
    return NextResponse.json(
      { ok: false, error: "Local DB endpoint is disabled in cloud mode." },
      { status: 403 }
    );
  }
  try {
    const db = readDiskDb();
    return NextResponse.json({ exists: true, db });
  } catch (err) {
    return NextResponse.json(
      { exists: false, db: null, error: String(err) },
      { status: 200 }
    );
  }
}

export async function POST(req: NextRequest) {
  if (isLocalDbDisabled()) {
    return NextResponse.json(
      { ok: false, error: "Local DB endpoint is disabled in cloud mode." },
      { status: 403 }
    );
  }
  try {
    const body = await req.json();
    if (!body || typeof body !== "object") {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    // 1. Explicit Action: Delete Transaction
    if (body && body.action === "delete_transaction" && body.transactionId) {
      const diskDb = readDiskDb();
      diskDb.deletedTransactionIds = Array.from(new Set([...(diskDb.deletedTransactionIds ?? []), body.transactionId]));
      diskDb.transactions = (diskDb.transactions || []).filter(
        (t) => t.id !== body.transactionId
      );
      writeDiskDb(diskDb);
      return NextResponse.json({ ok: true, deleted: body.transactionId });
    }

    // Explicit Action: Save Category (Insert or Update)
    if (body && body.action === "save_category" && body.category) {
      const diskDb = readDiskDb();
      const cat = body.category;
      diskDb.categories = diskDb.categories || [];
      if (diskDb.deletedCategoryIds?.includes(cat.id)) {
        return NextResponse.json({ ok: false, error: "Kategori sudah dihapus." }, { status: 409 });
      }
      const idx = diskDb.categories.findIndex((c) => c.id === cat.id);
      if (idx !== -1) {
        diskDb.categories[idx] = {
          ...diskDb.categories[idx],
          ...cat,
          updated_at: new Date().toISOString(),
        };
      } else {
        diskDb.categories.push(cat);
      }
      writeDiskDb(diskDb);
      return NextResponse.json({ ok: true, category: cat });
    }

    // Explicit Action: Delete Category
    if (body && body.action === "delete_category" && body.categoryId) {
      const diskDb = readDiskDb();
      diskDb.deletedCategoryIds = Array.from(new Set([...(diskDb.deletedCategoryIds ?? []), body.categoryId]));
      diskDb.categories = (diskDb.categories || []).filter(
        (c) => c.id !== body.categoryId
      );
      writeDiskDb(diskDb);
      return NextResponse.json({ ok: true, deleted: body.categoryId });
    }

    // 2. Full DB synchronization / update
    if (body && body.db) {
      const existingDb = readDiskDb();

      const incoming: Partial<LocalDatabaseState> = body.db;
      const deletedTransactions = new Set<string>([
        ...(existingDb.deletedTransactionIds ?? []), ...(incoming.deletedTransactionIds ?? []),
        ...(Array.isArray(body.deletedTransactionIds) ? body.deletedTransactionIds : []),
      ]);
      const deletedCategories = new Set([...(existingDb.deletedCategoryIds ?? []), ...(incoming.deletedCategoryIds ?? [])]);
      const merged = {
        deletedTransactionIds: Array.from(deletedTransactions),
        deletedCategoryIds: Array.from(deletedCategories),
        users: mergeLists(existingDb.users, incoming.users),
        profiles: mergeLists(existingDb.profiles, incoming.profiles),
        couples: mergeLists(existingDb.couples, incoming.couples),
        couple_members: mergeCoupleMembers(existingDb.couple_members, incoming.couple_members),
        categories: mergeLists(existingDb.categories, incoming.categories).filter(c => !deletedCategories.has(c.id)),
        transactions: mergeLists(existingDb.transactions, incoming.transactions).filter(t => !deletedTransactions.has(t.id)),
        budgets: mergeLists(existingDb.budgets, incoming.budgets),
        savings_goals: mergeLists(existingDb.savings_goals, incoming.savings_goals),
        dream_planner_settings: mergeDreamPlannerSettings(
          existingDb.dream_planner_settings,
          incoming.dream_planner_settings
        ),
        invitations: mergeLists(existingDb.invitations, incoming.invitations),
      };

      writeDiskDb(merged);
      return NextResponse.json({ ok: true, count: merged.transactions.length });
    }

    return NextResponse.json({ ok: false }, { status: 400 });
  } catch (err) {
    return NextResponse.json({ ok: false, error: String(err) }, { status: 500 });
  }
}

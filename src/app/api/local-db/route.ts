import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const DB_FILE_PATH = path.join(process.cwd(), ".melodi-local-db.json");

export const dynamic = "force-dynamic";

function isLocalDbDisabled(): boolean {
  const hasSupabase =
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  return hasSupabase || process.env.VERCEL === "1";
}

function readDiskDb(): Record<string, any> {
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
      invitations: [],
    };
  }
}

function writeDiskDb(db: Record<string, any>) {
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
      diskDb.transactions = (diskDb.transactions || []).filter(
        (t: any) => t.id !== body.transactionId
      );
      writeDiskDb(diskDb);
      return NextResponse.json({ ok: true, deleted: body.transactionId });
    }

    // Explicit Action: Save Category (Insert or Update)
    if (body && body.action === "save_category" && body.category) {
      const diskDb = readDiskDb();
      const cat = body.category;
      diskDb.categories = diskDb.categories || [];
      const idx = diskDb.categories.findIndex((c: any) => c.id === cat.id);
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
      diskDb.categories = (diskDb.categories || []).filter(
        (c: any) => c.id !== body.categoryId
      );
      writeDiskDb(diskDb);
      return NextResponse.json({ ok: true, deleted: body.categoryId });
    }

    // 2. Full DB synchronization / update
    if (body && body.db) {
      const existingDb = readDiskDb();

      // If client notified of explicitly deleted IDs, purge them from disk first
      let currentTransactions = existingDb.transactions || [];
      if (body.deletedTransactionIds && Array.isArray(body.deletedTransactionIds)) {
        const delSet = new Set(body.deletedTransactionIds);
        currentTransactions = currentTransactions.filter((t: any) => !delSet.has(t.id));
      }

      const merged = {
        users: mergeLists(existingDb.users, body.db.users),
        profiles: mergeLists(existingDb.profiles, body.db.profiles),
        couples: mergeLists(existingDb.couples, body.db.couples),
        couple_members: mergeCoupleMembers(existingDb.couple_members, body.db.couple_members),
        categories: body.db.categories?.length ? body.db.categories : existingDb.categories,
        transactions: mergeLists(currentTransactions, body.db.transactions),
        budgets: mergeLists(existingDb.budgets, body.db.budgets),
        savings_goals: mergeLists(existingDb.savings_goals, body.db.savings_goals),
        invitations: mergeLists(existingDb.invitations, body.db.invitations),
      };

      writeDiskDb(merged);
      return NextResponse.json({ ok: true, count: merged.transactions.length });
    }

    return NextResponse.json({ ok: false }, { status: 400 });
  } catch (err) {
    return NextResponse.json({ ok: false, error: String(err) }, { status: 500 });
  }
}

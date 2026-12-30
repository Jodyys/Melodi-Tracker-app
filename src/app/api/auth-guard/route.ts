import { NextRequest, NextResponse } from "next/server";

interface AttemptRecord {
  count: number;
  windowStart: number;
}

const WINDOW_MS = 2 * 60 * 1000; // 2 minutes
const MAX_ATTEMPTS = 5;
const MAX_TRACKED_IPS = 1000;
const attemptsMap = new Map<string, AttemptRecord>();

function pruneExpired(now: number) {
  if (attemptsMap.size < MAX_TRACKED_IPS) return;
  attemptsMap.forEach((record, key) => {
    if (now - record.windowStart > WINDOW_MS) {
      attemptsMap.delete(key);
    }
  });
}

function getClientIp(req: NextRequest): string {
  const cfIp = req.headers.get("cf-connecting-ip");
  if (cfIp) return cfIp.trim();
  const vercelIp = req.headers.get("x-vercel-forwarded-for");
  if (vercelIp) return vercelIp.split(",")[0].trim();
  const realIp = req.headers.get("x-real-ip");
  if (realIp) return realIp.trim();
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return "unknown-ip";
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const kind = body?.kind === "register" ? "register" : "login";
    const ip = getClientIp(req);
    const key = `${kind}:${ip}`;

    const now = Date.now();
    pruneExpired(now);
    const record = attemptsMap.get(key);

    if (!record || now - record.windowStart > WINDOW_MS) {
      attemptsMap.set(key, { count: 1, windowStart: now });
      return NextResponse.json({
        allowed: true,
        remaining: MAX_ATTEMPTS - 1,
      });
    }

    if (record.count >= MAX_ATTEMPTS) {
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((WINDOW_MS - (now - record.windowStart)) / 1000)
      );
      return NextResponse.json(
        {
          allowed: false,
          retryAfterSeconds,
          error: `Terlalu banyak percobaan ${kind}. Coba lagi dalam ${retryAfterSeconds} detik.`,
        },
        {
          status: 429,
          headers: { "Retry-After": String(retryAfterSeconds) },
        }
      );
    }

    record.count += 1;
    attemptsMap.set(key, record);

    return NextResponse.json({
      allowed: true,
      remaining: Math.max(0, MAX_ATTEMPTS - record.count),
    });
  } catch {
    return NextResponse.json({ allowed: true });
  }
}

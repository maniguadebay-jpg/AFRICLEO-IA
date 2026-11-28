import { randomBytes, scryptSync, timingSafeEqual, createHash } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users, sessions, activities, type User } from "@/db/schema";

const COOKIE = "afrileo_session";
const SESSION_DAYS = 30;

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const candidate = scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, "hex");
  return candidate.length === expected.length && timingSafeEqual(candidate, expected);
}

function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

async function isHttpsRequest(): Promise<boolean> {
  try {
    const hdrs = await headers();
    const proto = hdrs.get("x-forwarded-proto")?.split(",")[0]?.trim();
    const origin = hdrs.get("origin") ?? "";
    return proto === "https" || origin.startsWith("https://");
  } catch {
    return process.env.NODE_ENV === "production";
  }
}

export async function createSession(userId: string): Promise<void> {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await db.insert(sessions).values({ tokenHash: sha256(token), userId, expiresAt });
  const store = await cookies();
  const https = await isHttpsRequest();
  store.set(COOKIE, token, {
    httpOnly: true,
    sameSite: https ? "none" : "lax",
    secure: https,
    partitioned: https ? true : undefined,
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession(): Promise<void> {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (token) {
    await db.delete(sessions).where(eq(sessions.tokenHash, sha256(token)));
    const https = await isHttpsRequest();
    store.set(COOKIE, "", {
      httpOnly: true,
      sameSite: https ? "none" : "lax",
      secure: https,
      partitioned: https ? true : undefined,
      path: "/",
      maxAge: 0,
    });
  }
}

export const getCurrentUser = cache(async (): Promise<User | null> => {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (!token) return null;
  const rows = await db
    .select({ user: users, expiresAt: sessions.expiresAt })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(eq(sessions.tokenHash, sha256(token)))
    .limit(1);
  const row = rows[0];
  if (!row || row.expiresAt.getTime() < Date.now()) return null;
  return row.user;
});

export async function requireUser(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireAdmin(): Promise<User> {
  const user = await requireUser();
  if (user.role !== "admin") redirect("/app");
  return user;
}

export function dayKey(d: Date = new Date()): string {
  return d.toISOString().slice(0, 10);
}

export async function awardXp(
  userId: string,
  kind: string,
  xp: number
): Promise<void> {
  const today = dayKey();
  const yesterday = dayKey(new Date(Date.now() - 24 * 60 * 60 * 1000));
  await db.insert(activities).values({ userId, kind, xp, day: today });
  const rows = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  const u = rows[0];
  if (!u) return;
  let streak = u.streak;
  if (u.lastActiveDay !== today) {
    streak = u.lastActiveDay === yesterday ? u.streak + 1 : 1;
  }
  await db
    .update(users)
    .set({ xp: u.xp + xp, streak, lastActiveDay: today })
    .where(eq(users.id, userId));
}

export function newParentCode(): string {
  return "AF-" + randomBytes(3).toString("hex").toUpperCase();
}
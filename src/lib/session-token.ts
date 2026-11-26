import { createHmac, timingSafeEqual } from "node:crypto";
import type { Role } from "@/services/ticket-workflow";

// Signed session cookie value: "<userId>.<role>.<signature>".
// Shared by proxy.ts (optimistic checks) and lib/session.ts.

export const SESSION_COOKIE = "session";

export type SessionPayload = { userId: number; role: Role };

function sign(value: string) {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("SESSION_SECRET is not set");
  return createHmac("sha256", secret).update(value).digest("base64url");
}

export function encodeSession({ userId, role }: SessionPayload): string {
  const value = `${userId}.${role}`;
  return `${value}.${sign(value)}`;
}

export function decodeSession(token: string | undefined): SessionPayload | null {
  if (!token) return null;
  const [userId, role, signature] = token.split(".");
  if (!userId || !role || !signature) return null;

  const expected = Buffer.from(sign(`${userId}.${role}`));
  const actual = Buffer.from(signature);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null;

  if (role !== "ADMIN" && role !== "TECHNICIAN" && role !== "STAFF") return null;
  return { userId: Number(userId), role };
}

export function dashboardPath(role: Role): string {
  return `/${role.toLowerCase()}/dashboard`;
}

import { redirect } from "next/navigation";
import { cache } from "react";
import { ActionError } from "./action-state";
import { queryOne } from "./db";
import { readSession } from "./session";
import { dashboardPath } from "./session-token";
import type { Role } from "@/services/ticket-workflow";

// Data Access Layer: every protected read and server action goes through here (NFR-01).

export type CurrentUser = {
  id: number;
  name: string;
  email: string;
  role: Role;
};

// Verifies the session cookie and that the user still exists and is active.
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const session = await readSession();
  if (!session) return null;

  const user = await queryOne<CurrentUser & { is_active: number }>(
    "SELECT id, name, email, role, is_active FROM users WHERE id = ?",
    [session.userId],
  );
  if (!user || !user.is_active) return null;
  return { id: user.id, name: user.name, email: user.email, role: user.role };
});

// For pages: redirects to /login, or to the user's own dashboard on a role mismatch.
export async function requireRole(...roles: Role[]): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!roles.includes(user.role)) redirect(dashboardPath(user.role));
  return user;
}

// For server actions: throws instead of redirecting.
export async function authorize(...roles: Role[]): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) throw new ActionError("Your session has expired. Please log in again.");
  if (!roles.includes(user.role)) throw new ActionError("You are not allowed to do that.");
  return user;
}

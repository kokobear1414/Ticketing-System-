"use server";

import { redirect } from "next/navigation";
import { field, type ActionState } from "@/lib/action-state";
import { queryOne } from "@/lib/db";
import { createSession, deleteSession } from "@/lib/session";
import { dashboardPath } from "@/lib/session-token";
import type { Role } from "@/services/ticket-workflow";

// FR-01. Passwords are compared as plain text for now (hashing is deferred, see NFR-01).
export async function login(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const email = field(formData, "email").toLowerCase();
  const password = field(formData, "password");
  if (!email || !password) return { error: "Enter your email and password." };

  const user = await queryOne<{ id: number; role: Role; password_hash: string; is_active: number }>(
    "SELECT id, role, password_hash, is_active FROM users WHERE email = ?",
    [email],
  );
  if (!user || user.password_hash !== password) return { error: "Invalid email or password." };
  if (!user.is_active) return { error: "This account has been deactivated. Contact your administrator." };

  await createSession({ userId: user.id, role: user.role });
  redirect(dashboardPath(user.role));
}

export async function logout() {
  await deleteSession();
  redirect("/login");
}

"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { ActionError, field, idField, runAction, type ActionState } from "@/lib/action-state";
import { authorize } from "@/lib/dal";
import { execute } from "@/lib/db";
import { ROLES } from "@/services/users";
import type { Role } from "@/services/ticket-workflow";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateUser(formData: FormData, passwordRequired: boolean) {
  const name = field(formData, "name");
  const email = field(formData, "email").toLowerCase();
  const role = field(formData, "role") as Role;
  const password = field(formData, "password");

  if (name.length < 2 || name.length > 100) throw new ActionError("Name must be between 2 and 100 characters.");
  if (!EMAIL_PATTERN.test(email)) throw new ActionError("Enter a valid email address.");
  if (!ROLES.includes(role)) throw new ActionError("Choose a role.");
  if ((passwordRequired || password) && password.length < 8) {
    throw new ActionError("Password must be at least 8 characters.");
  }
  return { name, email, role, password };
}

function isDuplicateEmail(error: unknown) {
  return typeof error === "object" && error !== null && "code" in error && error.code === "ER_DUP_ENTRY";
}

// FR-03. Passwords are stored as plain text for now (hashing is deferred, see NFR-01).
export async function createUser(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const result = await runAction(async () => {
    await authorize("ADMIN");
    const { name, email, role, password } = validateUser(formData, true);
    try {
      await execute("INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)", [
        name,
        email,
        password,
        role,
      ]);
    } catch (error) {
      if (isDuplicateEmail(error)) throw new ActionError("A user with this email already exists.");
      throw error;
    }
  });
  if (result?.error) return result;
  redirect("/admin/users");
}

export async function updateUser(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    const admin = await authorize("ADMIN");
    const userId = idField(formData, "userId");
    const { name, email, role, password } = validateUser(formData, false);
    const isActive = formData.get("isActive") === "on";

    if (userId === admin.id && (!isActive || role !== "ADMIN")) {
      throw new ActionError("You cannot deactivate your own account or remove your own admin role.");
    }

    try {
      await execute(
        `UPDATE users SET name = ?, email = ?, role = ?, is_active = ?${password ? ", password_hash = ?" : ""} WHERE id = ?`,
        password ? [name, email, role, isActive, password, userId] : [name, email, role, isActive, userId],
      );
    } catch (error) {
      if (isDuplicateEmail(error)) throw new ActionError("A user with this email already exists.");
      throw error;
    }
    refresh();
    return "User updated.";
  });
}

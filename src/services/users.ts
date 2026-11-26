import { query, queryOne } from "@/lib/db";
import type { Role } from "./ticket-workflow";

export const ROLES: Role[] = ["ADMIN", "TECHNICIAN", "STAFF"];

export type User = {
  id: number;
  name: string;
  email: string;
  role: Role;
  is_active: number;
  created_at: string;
};

export async function listUsers() {
  return query<User>("SELECT id, name, email, role, is_active, created_at FROM users ORDER BY role, name");
}

export async function getUser(id: number) {
  if (!Number.isInteger(id) || id <= 0) return null;
  return queryOne<User>("SELECT id, name, email, role, is_active, created_at FROM users WHERE id = ?", [id]);
}

import { query, queryOne } from "@/lib/db";
import type { CurrentUser } from "@/lib/dal";
import {
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
  TICKET_STATUSES,
  type TicketCategory,
  type TicketPriority,
  type TicketStatus,
} from "./ticket-workflow";

export const PAGE_SIZE = 10;

export type Ticket = {
  id: number;
  title: string;
  description: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  created_by: number;
  assigned_to: number | null;
  resolution: string | null;
  created_at: string;
  updated_at: string;
  resolved_at: string | null;
  closed_at: string | null;
  creator_name: string;
  assignee_name: string | null;
  assignee_active: number | null;
};

export type TicketFilters = {
  q?: string;
  status?: string;
  priority?: string;
  category?: string;
  page?: number;
};

const TICKET_SELECT = `
  SELECT t.*, c.name AS creator_name, a.name AS assignee_name, a.is_active AS assignee_active
  FROM tickets t
  JOIN users c ON c.id = t.created_by
  LEFT JOIN users a ON a.id = t.assigned_to`;

// Limits tickets to what the user may see (FR-05).
function scopeFor(user: CurrentUser): { sql: string; params: number[] } {
  if (user.role === "TECHNICIAN") return { sql: "t.assigned_to = ?", params: [user.id] };
  if (user.role === "STAFF") return { sql: "t.created_by = ?", params: [user.id] };
  return { sql: "1 = 1", params: [] };
}

export async function listTickets(user: CurrentUser, filters: TicketFilters) {
  const scope = scopeFor(user);
  const where = [scope.sql];
  const params: (string | number)[] = [...scope.params];

  const q = filters.q?.trim();
  if (q) {
    const idMatch = q.match(/^(?:tkt-?)?0*(\d+)$/i);
    if (idMatch) {
      where.push("(t.id = ? OR t.title LIKE ?)");
      params.push(Number(idMatch[1]), `%${q}%`);
    } else {
      where.push("(t.title LIKE ? OR t.description LIKE ?)");
      params.push(`%${q}%`, `%${q}%`);
    }
  }
  if (filters.status && (TICKET_STATUSES as readonly string[]).includes(filters.status)) {
    where.push("t.status = ?");
    params.push(filters.status);
  }
  if (filters.priority && (TICKET_PRIORITIES as readonly string[]).includes(filters.priority)) {
    where.push("t.priority = ?");
    params.push(filters.priority);
  }
  if (filters.category && (TICKET_CATEGORIES as readonly string[]).includes(filters.category)) {
    where.push("t.category = ?");
    params.push(filters.category);
  }

  const whereSql = where.join(" AND ");
  const page = Math.max(1, filters.page ?? 1);

  const [rows, countRow] = await Promise.all([
    query<Ticket>(
      `${TICKET_SELECT} WHERE ${whereSql} ORDER BY t.created_at DESC, t.id DESC LIMIT ? OFFSET ?`,
      [...params, PAGE_SIZE, (page - 1) * PAGE_SIZE],
    ),
    queryOne<{ total: number }>(`SELECT COUNT(*) AS total FROM tickets t WHERE ${whereSql}`, params),
  ]);

  return { tickets: rows, total: countRow?.total ?? 0, page, pageCount: Math.max(1, Math.ceil((countRow?.total ?? 0) / PAGE_SIZE)) };
}

export async function recentTickets(user: CurrentUser, limit = 5) {
  const scope = scopeFor(user);
  return query<Ticket>(`${TICKET_SELECT} WHERE ${scope.sql} ORDER BY t.updated_at DESC, t.id DESC LIMIT ?`, [
    ...scope.params,
    limit,
  ]);
}

// Returns null when the ticket does not exist or the user may not view it.
export async function getTicketForUser(user: CurrentUser, id: number) {
  if (!Number.isInteger(id) || id <= 0) return null;
  const scope = scopeFor(user);
  return queryOne<Ticket>(`${TICKET_SELECT} WHERE t.id = ? AND ${scope.sql}`, [id, ...scope.params]);
}

export type TimelineItem =
  | { kind: "comment"; id: number; created_at: string; actor_name: string; actor_role: string; body: string }
  | {
      kind: "history";
      id: number;
      created_at: string;
      actor_name: string;
      actor_role: string;
      field: "STATUS" | "PRIORITY" | "ASSIGNED_TO";
      old_value: string | null;
      new_value: string | null;
    };

// Comments and history merged into one activity timeline, oldest first (FR-12).
export async function getTimeline(ticketId: number): Promise<TimelineItem[]> {
  const [comments, history] = await Promise.all([
    query<{ id: number; created_at: string; actor_name: string; actor_role: string; body: string }>(
      `SELECT c.id, c.created_at, u.name AS actor_name, u.role AS actor_role, c.body
       FROM ticket_comments c JOIN users u ON u.id = c.author_id
       WHERE c.ticket_id = ?`,
      [ticketId],
    ),
    query<{
      id: number;
      created_at: string;
      actor_name: string;
      actor_role: string;
      field: "STATUS" | "PRIORITY" | "ASSIGNED_TO";
      old_value: string | null;
      new_value: string | null;
    }>(
      `SELECT h.id, h.created_at, u.name AS actor_name, u.role AS actor_role, h.field,
              IF(h.field = 'ASSIGNED_TO', ou.name, h.old_value) AS old_value,
              IF(h.field = 'ASSIGNED_TO', nu.name, h.new_value) AS new_value
       FROM ticket_history h
       JOIN users u ON u.id = h.actor_id
       LEFT JOIN users ou ON h.field = 'ASSIGNED_TO' AND ou.id = h.old_value
       LEFT JOIN users nu ON h.field = 'ASSIGNED_TO' AND nu.id = h.new_value
       WHERE h.ticket_id = ?`,
      [ticketId],
    ),
  ]);

  const items: TimelineItem[] = [
    ...comments.map((c) => ({ kind: "comment" as const, ...c })),
    ...history.map((h) => ({ kind: "history" as const, ...h })),
  ];
  // History before comments at the same timestamp, so "assigned" appears before the admin's note.
  return items.sort(
    (a, b) => a.created_at.localeCompare(b.created_at) || (a.kind === b.kind ? a.id - b.id : a.kind === "history" ? -1 : 1),
  );
}

export type StatusCounts = Record<TicketStatus, number>;

export async function countByStatus(user: CurrentUser): Promise<StatusCounts> {
  const scope = scopeFor(user);
  const rows = await query<{ status: TicketStatus; total: number }>(
    `SELECT t.status, COUNT(*) AS total FROM tickets t WHERE ${scope.sql} GROUP BY t.status`,
    scope.params,
  );
  const counts = Object.fromEntries(TICKET_STATUSES.map((s) => [s, 0])) as StatusCounts;
  for (const row of rows) counts[row.status] = Number(row.total);
  return counts;
}

export type TechnicianWorkload = {
  id: number;
  name: string;
  assigned: number;
  in_progress: number;
  resolved: number;
};

export async function technicianWorkload() {
  return query<TechnicianWorkload>(
    `SELECT u.id, u.name,
            CAST(COALESCE(SUM(t.status = 'ASSIGNED'), 0) AS UNSIGNED) AS assigned,
            CAST(COALESCE(SUM(t.status = 'IN_PROGRESS'), 0) AS UNSIGNED) AS in_progress,
            CAST(COALESCE(SUM(t.status IN ('RESOLVED', 'CLOSED')), 0) AS UNSIGNED) AS resolved
     FROM users u
     LEFT JOIN tickets t ON t.assigned_to = u.id
     WHERE u.role = 'TECHNICIAN' AND u.is_active = TRUE
     GROUP BY u.id, u.name
     ORDER BY u.name`,
  );
}

// Open work still assigned to deactivated technicians; shown on the admin dashboard for reassignment.
export async function ticketsWithInactiveAssignee() {
  return query<Ticket>(
    `${TICKET_SELECT} WHERE a.is_active = FALSE AND t.status IN ('ASSIGNED', 'IN_PROGRESS') ORDER BY t.created_at`,
  );
}

export async function activeTechnicians() {
  return query<{ id: number; name: string }>(
    "SELECT id, name FROM users WHERE role = 'TECHNICIAN' AND is_active = TRUE ORDER BY name",
  );
}

"use server";

import type { PoolConnection, RowDataPacket } from "mysql2/promise";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { ActionError, field, idField, runAction, type ActionState } from "@/lib/action-state";
import { authorize, type CurrentUser } from "@/lib/dal";
import { execute, transaction } from "@/lib/db";
import { label } from "@/lib/format";
import { recordHistory } from "@/services/ticket-history";
import {
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
  canTransition,
  type TicketPriority,
  type TicketStatus,
} from "@/services/ticket-workflow";

type LockedTicket = {
  id: number;
  status: TicketStatus;
  priority: TicketPriority;
  assigned_to: number | null;
};

// Loads and row-locks a ticket inside a transaction.
async function lockTicket(conn: PoolConnection, id: number): Promise<LockedTicket> {
  const [rows] = await conn.query<(LockedTicket & RowDataPacket)[]>(
    "SELECT id, status, priority, assigned_to FROM tickets WHERE id = ? FOR UPDATE",
    [id],
  );
  if (!rows[0]) throw new ActionError("Ticket not found.");
  return rows[0];
}

function requireAssignee(user: CurrentUser, ticket: LockedTicket) {
  if (user.role === "TECHNICIAN" && ticket.assigned_to !== user.id) {
    throw new ActionError("This ticket is not assigned to you.");
  }
}

function requireTransition(ticket: LockedTicket, to: TicketStatus, user: CurrentUser) {
  if (!canTransition(ticket.status, to, user.role)) {
    throw new ActionError(`Cannot change status from ${label(ticket.status)} to ${label(to)}.`);
  }
}

// FR-04
export async function createTicket(_prev: ActionState, formData: FormData): Promise<ActionState> {
  let ticketId = 0;
  const result = await runAction(async () => {
    const user = await authorize("STAFF");
    const title = field(formData, "title");
    const description = field(formData, "description");
    const category = field(formData, "category");
    const priority = field(formData, "priority");

    if (title.length < 5 || title.length > 200) throw new ActionError("Title must be between 5 and 200 characters.");
    if (description.length < 10) throw new ActionError("Please describe the problem in at least 10 characters.");
    if (!(TICKET_CATEGORIES as readonly string[]).includes(category)) throw new ActionError("Choose a category.");
    if (!(TICKET_PRIORITIES as readonly string[]).includes(priority)) throw new ActionError("Choose a priority.");

    const inserted = await execute(
      "INSERT INTO tickets (title, description, category, priority, created_by) VALUES (?, ?, ?, ?, ?)",
      [title, description, category, priority, user.id],
    );
    ticketId = inserted.insertId;
  });
  if (result?.error) return result;
  redirect(`/staff/tickets/${ticketId}`);
}

// FR-06: assigning or reassigning always sets the status to ASSIGNED.
export async function assignTicket(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    const user = await authorize("ADMIN");
    const ticketId = idField(formData, "ticketId");
    const technicianId = idField(formData, "technicianId");

    await transaction(async (conn) => {
      const ticket = await lockTicket(conn, ticketId);
      if (!["OPEN", "ASSIGNED", "IN_PROGRESS"].includes(ticket.status)) {
        throw new ActionError(`A ${label(ticket.status).toLowerCase()} ticket cannot be reassigned.`);
      }
      if (ticket.assigned_to === technicianId) throw new ActionError("The ticket is already assigned to this technician.");

      const [techs] = await conn.query<RowDataPacket[]>(
        "SELECT id FROM users WHERE id = ? AND role = 'TECHNICIAN' AND is_active = TRUE",
        [technicianId],
      );
      if (!techs[0]) throw new ActionError("Choose an active technician.");

      await conn.query("UPDATE tickets SET assigned_to = ?, status = 'ASSIGNED' WHERE id = ?", [technicianId, ticketId]);
      await recordHistory(conn, ticketId, user.id, "ASSIGNED_TO", ticket.assigned_to, technicianId);
      if (ticket.status !== "ASSIGNED") {
        await recordHistory(conn, ticketId, user.id, "STATUS", ticket.status, "ASSIGNED");
      }
    });
    refresh();
    return "Technician assigned.";
  });
}

// FR-07: ASSIGNED -> IN_PROGRESS
export async function startWork(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    const user = await authorize("TECHNICIAN");
    const ticketId = idField(formData, "ticketId");

    await transaction(async (conn) => {
      const ticket = await lockTicket(conn, ticketId);
      requireAssignee(user, ticket);
      requireTransition(ticket, "IN_PROGRESS", user);
      await conn.query("UPDATE tickets SET status = 'IN_PROGRESS' WHERE id = ?", [ticketId]);
      await recordHistory(conn, ticketId, user.id, "STATUS", ticket.status, "IN_PROGRESS");
    });
    refresh();
    return "Ticket marked as in progress.";
  });
}

// FR-09: IN_PROGRESS -> RESOLVED, resolution required.
export async function resolveTicket(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    const user = await authorize("TECHNICIAN");
    const ticketId = idField(formData, "ticketId");
    const resolution = field(formData, "resolution");
    if (resolution.length < 10) throw new ActionError("Describe the resolution in at least 10 characters.");

    await transaction(async (conn) => {
      const ticket = await lockTicket(conn, ticketId);
      requireAssignee(user, ticket);
      requireTransition(ticket, "RESOLVED", user);
      await conn.query("UPDATE tickets SET status = 'RESOLVED', resolution = ?, resolved_at = NOW() WHERE id = ?", [
        resolution,
        ticketId,
      ]);
      await recordHistory(conn, ticketId, user.id, "STATUS", ticket.status, "RESOLVED");
    });
    refresh();
    return "Ticket resolved.";
  });
}

// FR-13: RESOLVED -> CLOSED
export async function closeTicket(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    const user = await authorize("ADMIN");
    const ticketId = idField(formData, "ticketId");

    await transaction(async (conn) => {
      const ticket = await lockTicket(conn, ticketId);
      requireTransition(ticket, "CLOSED", user);
      await conn.query("UPDATE tickets SET status = 'CLOSED', closed_at = NOW() WHERE id = ?", [ticketId]);
      await recordHistory(conn, ticketId, user.id, "STATUS", ticket.status, "CLOSED");
    });
    refresh();
    return "Ticket closed.";
  });
}

// FR-14
export async function updatePriority(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    const user = await authorize("ADMIN", "TECHNICIAN");
    const ticketId = idField(formData, "ticketId");
    const priority = field(formData, "priority") as TicketPriority;
    if (!TICKET_PRIORITIES.includes(priority)) throw new ActionError("Choose a priority.");

    await transaction(async (conn) => {
      const ticket = await lockTicket(conn, ticketId);
      requireAssignee(user, ticket);
      if (ticket.status === "CLOSED") throw new ActionError("Closed tickets cannot be changed.");
      if (ticket.priority === priority) throw new ActionError(`Priority is already ${label(priority)}.`);
      await conn.query("UPDATE tickets SET priority = ? WHERE id = ?", [priority, ticketId]);
      await recordHistory(conn, ticketId, user.id, "PRIORITY", ticket.priority, priority);
    });
    refresh();
    return "Priority updated.";
  });
}

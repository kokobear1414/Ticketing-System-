"use server";

import { refresh } from "next/cache";
import { ActionError, field, idField, runAction, type ActionState } from "@/lib/action-state";
import { authorize } from "@/lib/dal";
import { execute } from "@/lib/db";
import { getTicketForUser } from "@/services/tickets";

// FR-08: admin on any ticket, technician on assigned tickets, staff on their own tickets.
export async function addComment(_prev: ActionState, formData: FormData): Promise<ActionState> {
  return runAction(async () => {
    const user = await authorize("ADMIN", "TECHNICIAN", "STAFF");
    const ticketId = idField(formData, "ticketId");
    const body = field(formData, "body");
    if (!body) throw new ActionError("Write a comment first.");
    if (body.length > 2000) throw new ActionError("Comments are limited to 2000 characters.");

    // getTicketForUser applies the same visibility rules as viewing the ticket.
    const ticket = await getTicketForUser(user, ticketId);
    if (!ticket) throw new ActionError("Ticket not found.");
    if (ticket.status === "CLOSED") throw new ActionError("Closed tickets cannot receive new comments.");

    await execute("INSERT INTO ticket_comments (ticket_id, author_id, body) VALUES (?, ?, ?)", [ticketId, user.id, body]);
    refresh();
    return "Comment added.";
  });
}

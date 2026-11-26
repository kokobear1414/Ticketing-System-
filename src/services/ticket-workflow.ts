// Allowed status transitions from FEATURES.md section 5.
export const TICKET_STATUSES = ["OPEN", "ASSIGNED", "IN_PROGRESS", "RESOLVED", "CLOSED"] as const;
export type TicketStatus = (typeof TICKET_STATUSES)[number];

export const TICKET_CATEGORIES = ["HARDWARE", "SOFTWARE", "NETWORK", "ACCOUNT_ACCESS", "OTHER"] as const;
export type TicketCategory = (typeof TICKET_CATEGORIES)[number];

export const TICKET_PRIORITIES = ["LOW", "MEDIUM", "HIGH", "URGENT"] as const;
export type TicketPriority = (typeof TICKET_PRIORITIES)[number];

export type Role = "ADMIN" | "TECHNICIAN" | "STAFF";

const TRANSITIONS: Record<TicketStatus, { to: TicketStatus; role: Role }[]> = {
  OPEN: [{ to: "ASSIGNED", role: "ADMIN" }],
  ASSIGNED: [
    { to: "IN_PROGRESS", role: "TECHNICIAN" },
    { to: "ASSIGNED", role: "ADMIN" },
  ],
  IN_PROGRESS: [
    { to: "RESOLVED", role: "TECHNICIAN" },
    { to: "ASSIGNED", role: "ADMIN" },
  ],
  RESOLVED: [{ to: "CLOSED", role: "ADMIN" }],
  CLOSED: [],
};

export function canTransition(from: TicketStatus, to: TicketStatus, role: Role): boolean {
  return TRANSITIONS[from].some((t) => t.to === to && t.role === role);
}

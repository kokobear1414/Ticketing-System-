import type { Role } from "@/services/ticket-workflow";

export type NavItem = { href: string; label: string; icon: IconName };
type IconName = "dashboard" | "tickets" | "users" | "plus";

export const NAV_ITEMS: Record<Role, NavItem[]> = {
  ADMIN: [
    { href: "/admin/dashboard", label: "Dashboard", icon: "dashboard" },
    { href: "/admin/tickets", label: "All Tickets", icon: "tickets" },
    { href: "/admin/users", label: "Users", icon: "users" },
  ],
  TECHNICIAN: [
    { href: "/technician/dashboard", label: "Dashboard", icon: "dashboard" },
    { href: "/technician/tickets", label: "My Tickets", icon: "tickets" },
  ],
  STAFF: [
    { href: "/staff/dashboard", label: "Dashboard", icon: "dashboard" },
    { href: "/staff/tickets", label: "My Tickets", icon: "tickets" },
    { href: "/staff/tickets/new", label: "Submit Ticket", icon: "plus" },
  ],
};

const PATHS: Record<IconName, string> = {
  dashboard: "M3 13h8V3H3v10Zm0 8h8v-6H3v6Zm10 0h8V11h-8v10Zm0-18v6h8V3h-8Z",
  tickets:
    "M4 5h16a1 1 0 0 1 1 1v3a2 2 0 0 0 0 4v3a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-3a2 2 0 0 0 0-4V6a1 1 0 0 1 1-1Zm5 0v12",
  users:
    "M16 19v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M9 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm13 9v-1a4 4 0 0 0-3-3.87M16 4.13a3 3 0 0 1 0 5.74",
  plus: "M12 5v14M5 12h14",
};

export function NavIcon({ name, className = "" }: { name: IconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`h-5 w-5 shrink-0 ${className}`}
    >
      <path d={PATHS[name]} />
    </svg>
  );
}

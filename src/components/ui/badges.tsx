import { label } from "@/lib/format";
import type { TicketPriority, TicketStatus } from "@/services/ticket-workflow";

const STATUS_STYLES: Record<TicketStatus, string> = {
  OPEN: "bg-sky-50 text-sky-700 ring-sky-600/20",
  ASSIGNED: "bg-violet-50 text-violet-700 ring-violet-600/20",
  IN_PROGRESS: "bg-amber-50 text-amber-800 ring-amber-600/20",
  RESOLVED: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  CLOSED: "bg-slate-100 text-slate-600 ring-slate-500/20",
};

const PRIORITY_STYLES: Record<TicketPriority, string> = {
  LOW: "bg-slate-100 text-slate-600 ring-slate-500/20",
  MEDIUM: "bg-blue-50 text-blue-700 ring-blue-600/20",
  HIGH: "bg-orange-50 text-orange-700 ring-orange-600/20",
  URGENT: "bg-rose-50 text-rose-700 ring-rose-600/20",
};

const badgeBase = "inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset";

export function StatusBadge({ status }: { status: TicketStatus }) {
  return <span className={`${badgeBase} ${STATUS_STYLES[status]}`}>{label(status)}</span>;
}

export function PriorityBadge({ priority }: { priority: TicketPriority }) {
  return <span className={`${badgeBase} ${PRIORITY_STYLES[priority]}`}>{label(priority)}</span>;
}

export function Badge({ children, tone = "slate" }: { children: React.ReactNode; tone?: "slate" | "emerald" | "rose" }) {
  const tones = {
    slate: "bg-slate-100 text-slate-600 ring-slate-500/20",
    emerald: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
    rose: "bg-rose-50 text-rose-700 ring-rose-600/20",
  };
  return <span className={`${badgeBase} ${tones[tone]}`}>{children}</span>;
}

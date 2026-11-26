import Link from "next/link";
import { PriorityBadge, StatusBadge } from "@/components/ui/badges";
import { cardClass } from "@/components/ui/styles";
import { formatDateTime, label, ticketCode } from "@/lib/format";
import type { Ticket } from "@/services/tickets";

export function TicketHeader({ ticket, backHref, backLabel }: { ticket: Ticket; backHref: string; backLabel: string }) {
  return (
    <div className="mb-6">
      <Link href={backHref} className="text-sm font-medium text-slate-500 hover:text-indigo-600">
        ← {backLabel}
      </Link>
      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="font-mono text-sm text-slate-400">{ticketCode(ticket.id)}</p>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{ticket.title}</h1>
        </div>
        <div className="flex shrink-0 gap-2">
          <PriorityBadge priority={ticket.priority} />
          <StatusBadge status={ticket.status} />
        </div>
      </div>
    </div>
  );
}

export function TicketDescription({ ticket }: { ticket: Ticket }) {
  return (
    <section className={`${cardClass} p-5`}>
      <h2 className="text-sm font-semibold text-slate-900">Description</h2>
      <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-700">{ticket.description}</p>
      {ticket.resolution && (
        <div className="mt-5 rounded-lg border border-emerald-200 bg-emerald-50 p-4">
          <h3 className="text-sm font-semibold text-emerald-800">Resolution</h3>
          <p className="mt-1 whitespace-pre-line text-sm leading-6 text-emerald-900">{ticket.resolution}</p>
        </div>
      )}
    </section>
  );
}

export function TicketInfo({ ticket }: { ticket: Ticket }) {
  const rows: [string, React.ReactNode][] = [
    ["Status", <StatusBadge key="s" status={ticket.status} />],
    ["Priority", <PriorityBadge key="p" priority={ticket.priority} />],
    ["Category", label(ticket.category)],
    ["Created by", ticket.creator_name],
    [
      "Assigned to",
      ticket.assignee_name ? (
        <span key="a">
          {ticket.assignee_name}
          {ticket.assignee_active === 0 && <span className="ml-1 text-xs text-rose-600">(inactive)</span>}
        </span>
      ) : (
        <span key="a" className="text-slate-400">
          Unassigned
        </span>
      ),
    ],
    ["Created", formatDateTime(ticket.created_at)],
    ["Last updated", formatDateTime(ticket.updated_at)],
  ];
  if (ticket.resolved_at) rows.push(["Resolved", formatDateTime(ticket.resolved_at)]);
  if (ticket.closed_at) rows.push(["Closed", formatDateTime(ticket.closed_at)]);

  return (
    <section className={`${cardClass} p-5`}>
      <h2 className="text-sm font-semibold text-slate-900">Details</h2>
      <dl className="mt-3 space-y-3 text-sm">
        {rows.map(([term, value]) => (
          <div key={term} className="flex items-center justify-between gap-4">
            <dt className="text-slate-500">{term}</dt>
            <dd className="text-right font-medium text-slate-800">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

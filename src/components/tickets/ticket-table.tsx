import Link from "next/link";
import { PriorityBadge, StatusBadge } from "@/components/ui/badges";
import { cardClass } from "@/components/ui/styles";
import { formatDate, label, ticketCode } from "@/lib/format";
import type { Ticket } from "@/services/tickets";

type Props = {
  tickets: Ticket[];
  basePath: string;
  showCreator?: boolean;
  showAssignee?: boolean;
  emptyMessage?: string;
  // Hides category and created date, for narrow dashboard columns.
  compact?: boolean;
};

function Assignee({ ticket }: { ticket: Ticket }) {
  if (!ticket.assignee_name) return <span className="text-slate-400">Unassigned</span>;
  return (
    <span>
      {ticket.assignee_name}
      {ticket.assignee_active === 0 && <span className="ml-1 text-xs text-rose-600">(inactive)</span>}
    </span>
  );
}

export function TicketTable({
  tickets,
  basePath,
  showCreator = false,
  showAssignee = true,
  emptyMessage = "No tickets found.",
  compact = false,
}: Props) {
  if (tickets.length === 0) {
    return (
      <div className={`${cardClass} px-6 py-12 text-center text-sm text-slate-500`}>{emptyMessage}</div>
    );
  }

  return (
    <div className={`${cardClass} overflow-x-auto`}>
      {/* Desktop table */}
      <table className="hidden w-full text-left text-sm md:table">
        <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-4 py-3">Ticket</th>
            {!compact && <th className="px-4 py-3">Category</th>}
            <th className="px-4 py-3">Priority</th>
            <th className="px-4 py-3">Status</th>
            {showCreator && <th className="px-4 py-3">Created by</th>}
            {showAssignee && <th className="px-4 py-3">Assigned to</th>}
            {!compact && <th className="px-4 py-3">Created</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {tickets.map((ticket) => (
            <tr key={ticket.id} className="hover:bg-slate-50">
              <td className="max-w-xs px-4 py-3">
                <Link href={`${basePath}/${ticket.id}`} className="group block">
                  <span className="block font-mono text-xs text-slate-400">{ticketCode(ticket.id)}</span>
                  <span className="block truncate font-medium text-slate-900 group-hover:text-indigo-600">{ticket.title}</span>
                </Link>
              </td>
              {!compact && <td className="px-4 py-3 text-slate-600">{label(ticket.category)}</td>}
              <td className="px-4 py-3">
                <PriorityBadge priority={ticket.priority} />
              </td>
              <td className="px-4 py-3">
                <StatusBadge status={ticket.status} />
              </td>
              {showCreator && <td className="px-4 py-3 text-slate-600">{ticket.creator_name}</td>}
              {showAssignee && (
                <td className="px-4 py-3 text-slate-600">
                  <Assignee ticket={ticket} />
                </td>
              )}
              {!compact && <td className="whitespace-nowrap px-4 py-3 text-slate-500">{formatDate(ticket.created_at)}</td>}
            </tr>
          ))}
        </tbody>
      </table>

      {/* Mobile cards */}
      <ul className="divide-y divide-slate-100 md:hidden">
        {tickets.map((ticket) => (
          <li key={ticket.id}>
            <Link href={`${basePath}/${ticket.id}`} className="block px-4 py-4 hover:bg-slate-50">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-mono text-xs text-slate-400">{ticketCode(ticket.id)}</p>
                  <p className="truncate font-medium text-slate-900">{ticket.title}</p>
                </div>
                <StatusBadge status={ticket.status} />
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <PriorityBadge priority={ticket.priority} />
                <span>{label(ticket.category)}</span>
                <span>·</span>
                <span>{formatDate(ticket.created_at)}</span>
                {showAssignee && (
                  <>
                    <span>·</span>
                    <Assignee ticket={ticket} />
                  </>
                )}
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

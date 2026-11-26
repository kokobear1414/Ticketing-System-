import type { Ticket, TimelineItem } from "@/services/tickets";
import { TicketDescription, TicketHeader, TicketInfo } from "./ticket-details";
import { Timeline } from "./timeline";

// Shared ticket detail layout; each role passes its own actions panel.
export function TicketView({
  ticket,
  timeline,
  canComment,
  backHref,
  backLabel,
  actions,
}: {
  ticket: Ticket;
  timeline: TimelineItem[];
  canComment: boolean;
  backHref: string;
  backLabel: string;
  actions?: React.ReactNode;
}) {
  return (
    <>
      <TicketHeader ticket={ticket} backHref={backHref} backLabel={backLabel} />
      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="min-w-0 space-y-6">
          <TicketDescription ticket={ticket} />
          <Timeline items={timeline} ticketId={ticket.id} canComment={canComment && ticket.status !== "CLOSED"} />
        </div>
        <div className="space-y-6">
          {actions}
          <TicketInfo ticket={ticket} />
        </div>
      </div>
    </>
  );
}

import { notFound } from "next/navigation";
import { TechnicianTicketActions } from "@/components/tickets/ticket-actions";
import { TicketView } from "@/components/tickets/ticket-view";
import { requireRole } from "@/lib/dal";
import { getTicketForUser, getTimeline } from "@/services/tickets";

// FR-07, FR-08, FR-09, FR-14
export default async function TechnicianTicketDetailPage({ params }: PageProps<"/technician/tickets/[id]">) {
  const user = await requireRole("TECHNICIAN");
  const { id } = await params;
  const ticket = await getTicketForUser(user, Number(id));
  if (!ticket) notFound();

  const timeline = await getTimeline(ticket.id);

  return (
    <TicketView
      ticket={ticket}
      timeline={timeline}
      canComment
      backHref="/technician/tickets"
      backLabel="My tickets"
      actions={<TechnicianTicketActions ticket={ticket} />}
    />
  );
}

import { notFound } from "next/navigation";
import { AdminTicketActions } from "@/components/tickets/ticket-actions";
import { TicketView } from "@/components/tickets/ticket-view";
import { requireRole } from "@/lib/dal";
import { activeTechnicians, getTicketForUser, getTimeline } from "@/services/tickets";

// FR-06, FR-08, FR-12, FR-13, FR-14
export default async function AdminTicketDetailPage({ params }: PageProps<"/admin/tickets/[id]">) {
  const user = await requireRole("ADMIN");
  const { id } = await params;
  const ticket = await getTicketForUser(user, Number(id));
  if (!ticket) notFound();

  const [timeline, technicians] = await Promise.all([getTimeline(ticket.id), activeTechnicians()]);

  return (
    <TicketView
      ticket={ticket}
      timeline={timeline}
      canComment
      backHref="/admin/tickets"
      backLabel="All tickets"
      actions={<AdminTicketActions ticket={ticket} technicians={technicians} />}
    />
  );
}

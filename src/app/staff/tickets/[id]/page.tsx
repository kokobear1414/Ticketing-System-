import { notFound } from "next/navigation";
import { TicketView } from "@/components/tickets/ticket-view";
import { requireRole } from "@/lib/dal";
import { getTicketForUser, getTimeline } from "@/services/tickets";

// FR-08, FR-10: track status, read comments and resolution.
export default async function StaffTicketDetailPage({ params }: PageProps<"/staff/tickets/[id]">) {
  const user = await requireRole("STAFF");
  const { id } = await params;
  const ticket = await getTicketForUser(user, Number(id));
  if (!ticket) notFound();

  const timeline = await getTimeline(ticket.id);

  return <TicketView ticket={ticket} timeline={timeline} canComment backHref="/staff/tickets" backLabel="My tickets" />;
}

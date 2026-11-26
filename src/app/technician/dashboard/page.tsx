import Link from "next/link";
import { TicketTable } from "@/components/tickets/ticket-table";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { requireRole } from "@/lib/dal";
import { countByStatus, listTickets } from "@/services/tickets";

// FR-11: assigned tickets, tickets in progress, resolved tickets.
export default async function TechnicianDashboardPage() {
  const user = await requireRole("TECHNICIAN");
  const [counts, inProgress, waiting] = await Promise.all([
    countByStatus(user),
    listTickets(user, { status: "IN_PROGRESS" }),
    listTickets(user, { status: "ASSIGNED" }),
  ]);
  const total = Object.values(counts).reduce((sum, n) => sum + n, 0);

  return (
    <>
      <PageHeader title="Technician Dashboard" description={`Welcome back, ${user.name}. Here is your queue.`} />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard label="Assigned to me" value={total} hint="All time" href="/technician/tickets" accent="indigo" />
        <StatCard
          label="Waiting to start"
          value={counts.ASSIGNED}
          href="/technician/tickets?status=ASSIGNED"
          accent="violet"
        />
        <StatCard label="In progress" value={counts.IN_PROGRESS} href="/technician/tickets?status=IN_PROGRESS" accent="amber" />
        <StatCard
          label="Resolved"
          value={counts.RESOLVED + counts.CLOSED}
          hint={`${counts.CLOSED} closed by admin`}
          href="/technician/tickets?status=RESOLVED"
          accent="emerald"
        />
      </div>

      <section className="mt-8">
        <h2 className="mb-3 text-sm font-semibold text-slate-900">In progress</h2>
        <TicketTable
          tickets={inProgress.tickets}
          basePath="/technician/tickets"
          showCreator
          showAssignee={false}
          emptyMessage="Nothing in progress right now."
        />
      </section>

      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">Waiting to start</h2>
          <Link href="/technician/tickets" className="text-sm font-medium text-indigo-600 hover:text-indigo-700">
            View all →
          </Link>
        </div>
        <TicketTable
          tickets={waiting.tickets}
          basePath="/technician/tickets"
          showCreator
          showAssignee={false}
          emptyMessage="No new tickets assigned to you."
        />
      </section>
    </>
  );
}

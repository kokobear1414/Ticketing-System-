import Link from "next/link";
import { TicketTable } from "@/components/tickets/ticket-table";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { buttonClass } from "@/components/ui/styles";
import { requireRole } from "@/lib/dal";
import { countByStatus, recentTickets } from "@/services/tickets";

// FR-10, FR-11: submitted tickets and their current statuses.
export default async function StaffDashboardPage() {
  const user = await requireRole("STAFF");
  const [counts, recent] = await Promise.all([countByStatus(user), recentTickets(user, 5)]);
  const total = Object.values(counts).reduce((sum, n) => sum + n, 0);

  return (
    <>
      <PageHeader
        title={`Hi, ${user.name.split(" ")[0]}`}
        description="Track the IT issues you have reported."
        actions={
          <Link href="/staff/tickets/new" className={buttonClass.primary}>
            + Submit ticket
          </Link>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard label="Submitted" value={total} href="/staff/tickets" accent="indigo" />
        <StatCard
          label="Waiting"
          value={counts.OPEN + counts.ASSIGNED}
          hint={`${counts.OPEN} open · ${counts.ASSIGNED} assigned`}
          accent="sky"
        />
        <StatCard label="In progress" value={counts.IN_PROGRESS} href="/staff/tickets?status=IN_PROGRESS" accent="amber" />
        <StatCard
          label="Resolved"
          value={counts.RESOLVED + counts.CLOSED}
          hint={`${counts.CLOSED} closed`}
          href="/staff/tickets?status=RESOLVED"
          accent="emerald"
        />
      </div>

      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">Recent tickets</h2>
          <Link href="/staff/tickets" className="text-sm font-medium text-indigo-600 hover:text-indigo-700">
            View all →
          </Link>
        </div>
        <TicketTable
          tickets={recent}
          basePath="/staff/tickets"
          emptyMessage="You have not submitted any tickets yet."
        />
      </section>
    </>
  );
}

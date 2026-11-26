import Link from "next/link";
import { TicketTable } from "@/components/tickets/ticket-table";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { cardClass } from "@/components/ui/styles";
import { requireRole } from "@/lib/dal";
import { countByStatus, recentTickets, technicianWorkload, ticketsWithInactiveAssignee } from "@/services/tickets";

// FR-11: total, unassigned, resolved tickets and technician workload.
export default async function AdminDashboardPage() {
  const user = await requireRole("ADMIN");
  const [counts, workload, flagged, recent] = await Promise.all([
    countByStatus(user),
    technicianWorkload(),
    ticketsWithInactiveAssignee(),
    recentTickets(user, 5),
  ]);
  const total = Object.values(counts).reduce((sum, n) => sum + n, 0);
  const maxLoad = Math.max(1, ...workload.map((t) => t.assigned + t.in_progress));

  return (
    <>
      <PageHeader title="Admin Dashboard" description={`Welcome back, ${user.name}. Here is the help desk at a glance.`} />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard label="Total tickets" value={total} href="/admin/tickets" accent="indigo" />
        <StatCard
          label="Unassigned"
          value={counts.OPEN}
          hint="Waiting for a technician"
          href="/admin/tickets?status=OPEN"
          accent="sky"
        />
        <StatCard
          label="In progress"
          value={counts.ASSIGNED + counts.IN_PROGRESS}
          hint={`${counts.ASSIGNED} assigned · ${counts.IN_PROGRESS} being worked on`}
          accent="amber"
        />
        <StatCard
          label="Resolved"
          value={counts.RESOLVED + counts.CLOSED}
          hint={`${counts.RESOLVED} awaiting closure`}
          href="/admin/tickets?status=RESOLVED"
          accent="emerald"
        />
      </div>

      {flagged.length > 0 && (
        <div className="mt-6 rounded-xl border border-rose-200 bg-rose-50 p-5">
          <h2 className="text-sm font-semibold text-rose-800">Needs reassignment</h2>
          <p className="mt-1 text-sm text-rose-700">These tickets are assigned to deactivated technicians.</p>
          <ul className="mt-3 space-y-1 text-sm">
            {flagged.map((t) => (
              <li key={t.id}>
                <Link href={`/admin/tickets/${t.id}`} className="font-medium text-rose-800 underline hover:text-rose-900">
                  {t.title}
                </Link>{" "}
                <span className="text-rose-600">— {t.assignee_name}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[22rem_1fr]">
        <section className={`${cardClass} p-5`}>
          <h2 className="text-sm font-semibold text-slate-900">Technician workload</h2>
          <p className="mt-1 text-xs text-slate-500">Active tickets per technician</p>
          <ul className="mt-4 space-y-4">
            {workload.map((tech) => {
              const active = tech.assigned + tech.in_progress;
              return (
                <li key={tech.id}>
                  <div className="flex justify-between text-sm">
                    <span className="font-medium text-slate-800">{tech.name}</span>
                    <span className="tabular-nums text-slate-500">{active} active</span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-indigo-500" style={{ width: `${(active / maxLoad) * 100}%` }} />
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    {tech.assigned} assigned · {tech.in_progress} in progress · {tech.resolved} resolved
                  </p>
                </li>
              );
            })}
            {workload.length === 0 && <li className="text-sm text-slate-500">No active technicians.</li>}
          </ul>
        </section>

        <section className="min-w-0">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Recently updated</h2>
            <Link href="/admin/tickets" className="text-sm font-medium text-indigo-600 hover:text-indigo-700">
              View all →
            </Link>
          </div>
          <TicketTable tickets={recent} basePath="/admin/tickets" compact />
        </section>
      </div>
    </>
  );
}

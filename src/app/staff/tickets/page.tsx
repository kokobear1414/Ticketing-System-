import Link from "next/link";
import { TicketFilters } from "@/components/tickets/ticket-filters";
import { TicketTable } from "@/components/tickets/ticket-table";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { buttonClass } from "@/components/ui/styles";
import { requireRole } from "@/lib/dal";
import { filterParams, parseTicketFilters } from "@/lib/search-params";
import { listTickets } from "@/services/tickets";

// FR-05, FR-10, FR-15
export default async function StaffTicketsPage({ searchParams }: PageProps<"/staff/tickets">) {
  const user = await requireRole("STAFF");
  const filters = parseTicketFilters(await searchParams);
  const { tickets, total, page, pageCount } = await listTickets(user, filters);

  return (
    <>
      <PageHeader
        title="My Tickets"
        description="Every ticket you have submitted."
        actions={
          <Link href="/staff/tickets/new" className={buttonClass.primary}>
            + Submit ticket
          </Link>
        }
      />
      <TicketFilters basePath="/staff/tickets" filters={filters} />
      <TicketTable tickets={tickets} basePath="/staff/tickets" emptyMessage="No tickets match your filters." />
      <Pagination basePath="/staff/tickets" searchParams={filterParams(filters)} page={page} pageCount={pageCount} total={total} />
    </>
  );
}

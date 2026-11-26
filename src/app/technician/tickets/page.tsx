import { TicketFilters } from "@/components/tickets/ticket-filters";
import { TicketTable } from "@/components/tickets/ticket-table";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { requireRole } from "@/lib/dal";
import { filterParams, parseTicketFilters } from "@/lib/search-params";
import { listTickets } from "@/services/tickets";

// FR-05, FR-15
export default async function TechnicianTicketsPage({ searchParams }: PageProps<"/technician/tickets">) {
  const user = await requireRole("TECHNICIAN");
  const filters = parseTicketFilters(await searchParams);
  const { tickets, total, page, pageCount } = await listTickets(user, filters);

  return (
    <>
      <PageHeader title="My Assigned Tickets" description="Tickets assigned to you by the admin." />
      <TicketFilters basePath="/technician/tickets" filters={filters} />
      <TicketTable tickets={tickets} basePath="/technician/tickets" showCreator showAssignee={false} />
      <Pagination
        basePath="/technician/tickets"
        searchParams={filterParams(filters)}
        page={page}
        pageCount={pageCount}
        total={total}
      />
    </>
  );
}

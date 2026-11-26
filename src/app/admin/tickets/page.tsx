import { TicketFilters } from "@/components/tickets/ticket-filters";
import { TicketTable } from "@/components/tickets/ticket-table";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { requireRole } from "@/lib/dal";
import { filterParams, parseTicketFilters } from "@/lib/search-params";
import { listTickets } from "@/services/tickets";

// FR-05, FR-15
export default async function AdminTicketsPage({ searchParams }: PageProps<"/admin/tickets">) {
  const user = await requireRole("ADMIN");
  const filters = parseTicketFilters(await searchParams);
  const { tickets, total, page, pageCount } = await listTickets(user, filters);

  return (
    <>
      <PageHeader title="All Tickets" description="Every ticket submitted to the help desk." />
      <TicketFilters basePath="/admin/tickets" filters={filters} />
      <TicketTable tickets={tickets} basePath="/admin/tickets" showCreator />
      <Pagination basePath="/admin/tickets" searchParams={filterParams(filters)} page={page} pageCount={pageCount} total={total} />
    </>
  );
}

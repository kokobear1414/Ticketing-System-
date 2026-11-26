import type { TicketFilters } from "@/services/tickets";

type RawSearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value || undefined;
}

export function parseTicketFilters(searchParams: RawSearchParams): TicketFilters {
  const page = Number(first(searchParams.page));
  return {
    q: first(searchParams.q),
    status: first(searchParams.status),
    priority: first(searchParams.priority),
    category: first(searchParams.category),
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };
}

// For pagination links: only the plain string values.
export function filterParams(filters: TicketFilters): Record<string, string | undefined> {
  return { q: filters.q, status: filters.status, priority: filters.priority, category: filters.category };
}

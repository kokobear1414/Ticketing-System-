import Link from "next/link";
import { buttonClass, inputClass } from "@/components/ui/styles";
import { label } from "@/lib/format";
import { TICKET_CATEGORIES, TICKET_PRIORITIES, TICKET_STATUSES } from "@/services/ticket-workflow";
import type { TicketFilters as Filters } from "@/services/tickets";

// Plain GET form: filters live in the URL so results can be bookmarked and paginated (FR-15).
export function TicketFilters({ basePath, filters }: { basePath: string; filters: Filters }) {
  const selects = [
    { name: "status", placeholder: "All statuses", options: TICKET_STATUSES, value: filters.status },
    { name: "priority", placeholder: "All priorities", options: TICKET_PRIORITIES, value: filters.priority },
    { name: "category", placeholder: "All categories", options: TICKET_CATEGORIES, value: filters.category },
  ];
  const hasFilters = Boolean(filters.q || filters.status || filters.priority || filters.category);

  return (
    <form action={basePath} className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_repeat(3,10rem)_auto]">
      <input
        type="search"
        name="q"
        defaultValue={filters.q}
        placeholder="Search by title, description or TKT-0001"
        aria-label="Search tickets"
        className={`${inputClass} sm:col-span-2 lg:col-span-1`}
      />
      {selects.map((select) => (
        <select
          key={select.name}
          name={select.name}
          defaultValue={select.value ?? ""}
          aria-label={select.placeholder}
          className={inputClass}
        >
          <option value="">{select.placeholder}</option>
          {select.options.map((option) => (
            <option key={option} value={option}>
              {label(option)}
            </option>
          ))}
        </select>
      ))}
      <div className="flex gap-2">
        <button type="submit" className={`${buttonClass.primary} flex-1`}>
          Filter
        </button>
        {hasFilters && (
          <Link href={basePath} className={buttonClass.secondary}>
            Clear
          </Link>
        )}
      </div>
    </form>
  );
}

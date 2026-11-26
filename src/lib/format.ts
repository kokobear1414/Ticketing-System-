const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function ticketCode(id: number): string {
  return `TKT-${String(id).padStart(4, "0")}`;
}

// "IN_PROGRESS" -> "In Progress"
export function label(value: string): string {
  return value
    .toLowerCase()
    .split("_")
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(" ");
}

// "2026-10-14 09:10:00" -> "14 Oct 2026, 09:10"
export function formatDateTime(value: string | null): string {
  if (!value) return "—";
  const [date, time] = value.split(" ");
  const [year, month, day] = date.split("-");
  return `${Number(day)} ${MONTHS[Number(month) - 1]} ${year}, ${time.slice(0, 5)}`;
}

export function formatDate(value: string | null): string {
  if (!value) return "—";
  return formatDateTime(value).split(",")[0];
}

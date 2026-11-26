import type { PoolConnection } from "mysql2/promise";

export type HistoryField = "STATUS" | "PRIORITY" | "ASSIGNED_TO";

// Called inside the same transaction as every status, priority and assignment change (FR-12, NFR-08).
export async function recordHistory(
  conn: PoolConnection,
  ticketId: number,
  actorId: number,
  field: HistoryField,
  oldValue: string | number | null,
  newValue: string | number | null,
) {
  await conn.query(
    "INSERT INTO ticket_history (ticket_id, actor_id, field, old_value, new_value) VALUES (?, ?, ?, ?, ?)",
    [ticketId, actorId, field, oldValue === null ? null : String(oldValue), newValue === null ? null : String(newValue)],
  );
}

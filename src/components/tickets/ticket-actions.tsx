import { assignTicket, closeTicket, resolveTicket, startWork, updatePriority } from "@/actions/tickets";
import { ActionForm, SubmitButton } from "@/components/ui/action-form";
import { cardClass, inputClass, labelClass } from "@/components/ui/styles";
import { label } from "@/lib/format";
import { TICKET_PRIORITIES } from "@/services/ticket-workflow";
import type { Ticket } from "@/services/tickets";

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className={`${cardClass} p-5`}>
      <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
      <div className="mt-4 space-y-5">{children}</div>
    </section>
  );
}

function PriorityForm({ ticket }: { ticket: Ticket }) {
  return (
    <ActionForm action={updatePriority} className="space-y-2">
      <input type="hidden" name="ticketId" value={ticket.id} />
      <label htmlFor="priority" className={labelClass}>
        Priority
      </label>
      <div className="flex gap-2">
        <select id="priority" name="priority" defaultValue={ticket.priority} className={inputClass}>
          {TICKET_PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {label(p)}
            </option>
          ))}
        </select>
        <SubmitButton variant="secondary">Update</SubmitButton>
      </div>
    </ActionForm>
  );
}

// Admin: assign/reassign, change priority, close resolved tickets (FR-06, FR-13, FR-14).
export function AdminTicketActions({ ticket, technicians }: { ticket: Ticket; technicians: { id: number; name: string }[] }) {
  const canAssign = ["OPEN", "ASSIGNED", "IN_PROGRESS"].includes(ticket.status);

  if (ticket.status === "CLOSED") {
    return (
      <Panel title="Actions">
        <p className="text-sm text-slate-500">This ticket is closed and can no longer be changed.</p>
      </Panel>
    );
  }

  return (
    <Panel title="Actions">
      {ticket.status === "RESOLVED" && (
        <ActionForm action={closeTicket} className="space-y-2">
          <input type="hidden" name="ticketId" value={ticket.id} />
          <p className="text-sm text-slate-600">The technician has resolved this ticket. Close it once the work is confirmed.</p>
          <SubmitButton variant="success" pendingText="Closing..." className="w-full">
            Close ticket
          </SubmitButton>
        </ActionForm>
      )}

      {canAssign && (
        <ActionForm action={assignTicket} className="space-y-2">
          <input type="hidden" name="ticketId" value={ticket.id} />
          <label htmlFor="technicianId" className={labelClass}>
            {ticket.assigned_to ? "Reassign technician" : "Assign technician"}
          </label>
          <div className="flex gap-2">
            <select
              id="technicianId"
              name="technicianId"
              required
              defaultValue={ticket.assignee_active ? String(ticket.assigned_to) : ""}
              className={inputClass}
            >
              <option value="" disabled>
                Select technician
              </option>
              {technicians.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
            <SubmitButton pendingText="Assigning...">{ticket.assigned_to ? "Reassign" : "Assign"}</SubmitButton>
          </div>
          {ticket.status === "IN_PROGRESS" && (
            <p className="text-xs text-slate-500">Reassigning resets the status to Assigned.</p>
          )}
          {ticket.assignee_active === 0 && (
            <p className="text-xs text-rose-600">The current technician is deactivated. Please reassign this ticket.</p>
          )}
        </ActionForm>
      )}

      <PriorityForm ticket={ticket} />
    </Panel>
  );
}

// Technician: start work, change priority, record resolution (FR-07, FR-09, FR-14).
export function TechnicianTicketActions({ ticket }: { ticket: Ticket }) {
  if (ticket.status === "RESOLVED" || ticket.status === "CLOSED") {
    return (
      <Panel title="Actions">
        <p className="text-sm text-slate-500">
          {ticket.status === "RESOLVED"
            ? "You resolved this ticket. An admin will close it."
            : "This ticket is closed and can no longer be changed."}
        </p>
      </Panel>
    );
  }

  return (
    <Panel title="Actions">
      {ticket.status === "ASSIGNED" && (
        <ActionForm action={startWork} className="space-y-2">
          <input type="hidden" name="ticketId" value={ticket.id} />
          <p className="text-sm text-slate-600">Start working on this ticket to let the staff member know it is being handled.</p>
          <SubmitButton pendingText="Starting..." className="w-full">
            Start work
          </SubmitButton>
        </ActionForm>
      )}

      {ticket.status === "IN_PROGRESS" && (
        <ActionForm action={resolveTicket} className="space-y-2">
          <input type="hidden" name="ticketId" value={ticket.id} />
          <label htmlFor="resolution" className={labelClass}>
            Resolution
          </label>
          <textarea
            id="resolution"
            name="resolution"
            rows={4}
            required
            minLength={10}
            placeholder="Describe how the issue was fixed..."
            className={inputClass}
          />
          <SubmitButton variant="success" pendingText="Resolving..." className="w-full">
            Mark as resolved
          </SubmitButton>
        </ActionForm>
      )}

      <PriorityForm ticket={ticket} />
    </Panel>
  );
}

import Link from "next/link";
import { createTicket } from "@/actions/tickets";
import { ActionForm, SubmitButton } from "@/components/ui/action-form";
import { PageHeader } from "@/components/ui/page-header";
import { cardClass, inputClass, labelClass } from "@/components/ui/styles";
import { requireRole } from "@/lib/dal";
import { label } from "@/lib/format";
import { TICKET_CATEGORIES, TICKET_PRIORITIES } from "@/services/ticket-workflow";

// FR-04
export default async function NewTicketPage() {
  await requireRole("STAFF");

  return (
    <div className="max-w-2xl">
      <Link href="/staff/tickets" className="text-sm font-medium text-slate-500 hover:text-indigo-600">
        ← My tickets
      </Link>
      <div className="mt-3">
        <PageHeader title="Submit a ticket" description="Describe the problem and the IT team will pick it up." />
      </div>

      <div className={`${cardClass} p-6`}>
        <ActionForm action={createTicket} className="space-y-5">
          <div>
            <label htmlFor="title" className={labelClass}>
              Title
            </label>
            <input
              id="title"
              name="title"
              required
              minLength={5}
              maxLength={200}
              placeholder="e.g. Unable to connect to Wi-Fi"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="description" className={labelClass}>
              Description
            </label>
            <textarea
              id="description"
              name="description"
              rows={6}
              required
              minLength={10}
              placeholder="What happened? When did it start? Any error messages?"
              className={inputClass}
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="category" className={labelClass}>
                Category
              </label>
              <select id="category" name="category" required defaultValue="" className={inputClass}>
                <option value="" disabled>
                  Select category
                </option>
                {TICKET_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {label(c)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="priority" className={labelClass}>
                Priority
              </label>
              <select id="priority" name="priority" required defaultValue="MEDIUM" className={inputClass}>
                {TICKET_PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {label(p)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Link href="/staff/tickets" className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100">
              Cancel
            </Link>
            <SubmitButton pendingText="Submitting...">Submit ticket</SubmitButton>
          </div>
        </ActionForm>
      </div>
    </div>
  );
}

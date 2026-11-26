import { addComment } from "@/actions/comments";
import { ActionForm, SubmitButton } from "@/components/ui/action-form";
import { cardClass, inputClass } from "@/components/ui/styles";
import { formatDateTime, label } from "@/lib/format";
import type { TimelineItem } from "@/services/tickets";

function describeChange(item: Extract<TimelineItem, { kind: "history" }>) {
  if (item.field === "ASSIGNED_TO") {
    return item.old_value ? (
      <>
        reassigned the ticket from <strong>{item.old_value}</strong> to <strong>{item.new_value}</strong>
      </>
    ) : (
      <>
        assigned the ticket to <strong>{item.new_value}</strong>
      </>
    );
  }
  const what = item.field === "STATUS" ? "status" : "priority";
  return (
    <>
      changed {what} from <strong>{label(item.old_value ?? "")}</strong> to <strong>{label(item.new_value ?? "")}</strong>
    </>
  );
}

// Activity timeline: comments and recorded changes, showing who did what and when (Feature 4).
export function Timeline({ items, ticketId, canComment }: { items: TimelineItem[]; ticketId: number; canComment: boolean }) {
  return (
    <section className={`${cardClass} p-5`}>
      <h2 className="text-sm font-semibold text-slate-900">Activity</h2>

      {items.length === 0 ? (
        <p className="mt-3 text-sm text-slate-500">No activity yet.</p>
      ) : (
        <ol className="mt-4 space-y-4">
          {items.map((item) => (
            <li key={`${item.kind}-${item.id}`} className="flex gap-3">
              <span
                className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${item.kind === "comment" ? "bg-indigo-500" : "bg-slate-300"}`}
              />
              <div className="min-w-0 flex-1">
                {item.kind === "comment" ? (
                  <>
                    <p className="text-sm">
                      <span className="font-medium text-slate-900">{item.actor_name}</span>{" "}
                      <span className="text-xs text-slate-400">
                        {label(item.actor_role)} · {formatDateTime(item.created_at)}
                      </span>
                    </p>
                    <p className="mt-1 whitespace-pre-line rounded-lg bg-slate-50 px-3 py-2 text-sm leading-6 text-slate-700">
                      {item.body}
                    </p>
                  </>
                ) : (
                  <p className="text-sm text-slate-600">
                    <span className="font-medium text-slate-900">{item.actor_name}</span> {describeChange(item)}
                    <span className="block text-xs text-slate-400">{formatDateTime(item.created_at)}</span>
                  </p>
                )}
              </div>
            </li>
          ))}
        </ol>
      )}

      {canComment && (
        <ActionForm action={addComment} className="mt-6 space-y-3 border-t border-slate-100 pt-5">
          <input type="hidden" name="ticketId" value={ticketId} />
          <label htmlFor="comment" className="sr-only">
            Add a comment
          </label>
          <textarea
            id="comment"
            name="body"
            rows={3}
            required
            maxLength={2000}
            placeholder="Add a comment or troubleshooting note..."
            className={inputClass}
          />
          <div className="flex justify-end">
            <SubmitButton pendingText="Posting...">Post comment</SubmitButton>
          </div>
        </ActionForm>
      )}
    </section>
  );
}

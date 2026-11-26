import { createUser, updateUser } from "@/actions/users";
import { ActionForm, SubmitButton } from "@/components/ui/action-form";
import { inputClass, labelClass } from "@/components/ui/styles";
import { label } from "@/lib/format";
import { ROLES, type User } from "@/services/users";

// Create form when `user` is omitted, edit form otherwise (FR-03).
export function UserForm({ user, isSelf = false }: { user?: User; isSelf?: boolean }) {
  return (
    <ActionForm action={user ? updateUser : createUser} className="space-y-5">
      {user && <input type="hidden" name="userId" value={user.id} />}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className={labelClass}>
            Full name
          </label>
          <input id="name" name="name" required minLength={2} maxLength={100} defaultValue={user?.name} className={inputClass} />
        </div>
        <div>
          <label htmlFor="email" className={labelClass}>
            Email
          </label>
          <input id="email" name="email" type="email" required defaultValue={user?.email} className={inputClass} />
        </div>
        <div>
          <label htmlFor="role" className={labelClass}>
            Role
          </label>
          <select id="role" name="role" required defaultValue={user?.role ?? "STAFF"} disabled={isSelf} className={inputClass}>
            {ROLES.map((role) => (
              <option key={role} value={role}>
                {label(role)}
              </option>
            ))}
          </select>
          {/* Disabled selects are not submitted, so keep the admin's own role. */}
          {isSelf && <input type="hidden" name="role" value={user?.role} />}
        </div>
        <div>
          <label htmlFor="password" className={labelClass}>
            {user ? "New password" : "Password"}
          </label>
          <input
            id="password"
            name="password"
            type="password"
            minLength={8}
            required={!user}
            autoComplete="new-password"
            placeholder={user ? "Leave blank to keep current" : "At least 8 characters"}
            className={inputClass}
          />
        </div>
      </div>

      {user && (
        <label className="flex items-start gap-3 rounded-lg border border-slate-200 p-4">
          <input
            type="checkbox"
            name="isActive"
            defaultChecked={Boolean(user.is_active)}
            disabled={isSelf}
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600"
          />
          {isSelf && <input type="hidden" name="isActive" value="on" />}
          <span>
            <span className="block text-sm font-medium text-slate-800">Active account</span>
            <span className="block text-xs text-slate-500">
              {isSelf
                ? "You cannot deactivate your own account."
                : "Deactivated users cannot log in. Their tickets stay assigned until reassigned."}
            </span>
          </span>
        </label>
      )}

      <div className="flex justify-end">
        <SubmitButton pendingText={user ? "Saving..." : "Creating..."}>{user ? "Save changes" : "Create user"}</SubmitButton>
      </div>
    </ActionForm>
  );
}

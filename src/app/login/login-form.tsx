import { login } from "@/actions/auth";
import { ActionForm, SubmitButton } from "@/components/ui/action-form";
import { inputClass, labelClass } from "@/components/ui/styles";

export function LoginForm() {
  return (
    <ActionForm action={login} className="space-y-4">
      <div>
        <label htmlFor="email" className={labelClass}>
          Email
        </label>
        <input id="email" name="email" type="email" autoComplete="email" required className={inputClass} />
      </div>
      <div>
        <label htmlFor="password" className={labelClass}>
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className={inputClass}
        />
      </div>
      <SubmitButton pendingText="Logging in..." className="w-full">
        Log in
      </SubmitButton>
    </ActionForm>
  );
}

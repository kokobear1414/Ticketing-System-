import type { Metadata } from "next";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Log in · IT Help Desk" };

const DEMO_ACCOUNTS = [
  { role: "Admin", email: "admin@helpdesk.local" },
  { role: "Technician", email: "farid@helpdesk.local" },
  { role: "Staff", email: "nurul@helpdesk.local" },
];

export default function LoginPage() {
  return (
    <div className="flex min-h-full flex-1 items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-600 text-lg font-bold text-white">
            IT
          </div>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-slate-900">IT Help Desk</h1>
          <p className="mt-1 text-sm text-slate-500">Log in to report and track IT issues.</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <LoginForm />
        </div>

        <div className="mt-6 rounded-xl border border-dashed border-slate-300 p-4 text-xs text-slate-500">
          <p className="font-medium text-slate-600">Demo accounts (password: Password123!)</p>
          <ul className="mt-2 space-y-1">
            {DEMO_ACCOUNTS.map((account) => (
              <li key={account.email} className="flex justify-between gap-2">
                <span>{account.role}</span>
                <span className="font-mono">{account.email}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

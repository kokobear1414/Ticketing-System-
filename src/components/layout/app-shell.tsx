import { Suspense } from "react";
import { logout } from "@/actions/auth";
import { getCurrentUser } from "@/lib/dal";
import { label } from "@/lib/format";
import type { Role } from "@/services/ticket-workflow";
import { NAV_ITEMS } from "./nav-items";
import { NavLinks, NavList } from "./nav-links";

async function UserMenu() {
  const user = await getCurrentUser();
  if (!user) return null;
  const initials = user.name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="flex items-center gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700">
        {initials}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-slate-900">{user.name}</p>
        <p className="truncate text-xs text-slate-500">{label(user.role)}</p>
      </div>
      <form action={logout}>
        <button
          type="submit"
          className="rounded-lg px-2 py-1 text-sm font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-900"
        >
          Log out
        </button>
      </form>
    </div>
  );
}

function UserMenuSkeleton() {
  return <div className="h-9 animate-pulse rounded-lg bg-slate-100" />;
}

export function AppShell({ role, children }: { role: Role; children: React.ReactNode }) {
  const items = NAV_ITEMS[role];
  return (
    <div className="flex-1 bg-slate-50 lg:flex">
      <aside className="border-b border-slate-200 bg-white lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col lg:border-b-0 lg:border-r">
        <div className="flex items-center gap-2 px-4 pt-4 lg:px-6 lg:pt-6">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-sm font-bold text-white">IT</div>
          <div>
            <p className="text-sm font-semibold text-slate-900">IT Help Desk</p>
            <p className="text-xs text-slate-500">{label(role)} portal</p>
          </div>
        </div>
        <nav className="px-4 py-3 lg:flex-1 lg:px-4 lg:py-6">
          <Suspense fallback={<NavList items={items} />}>
            <NavLinks items={items} />
          </Suspense>
        </nav>
        <div className="border-t border-slate-200 px-4 py-3 lg:px-6 lg:py-4">
          <Suspense fallback={<UserMenuSkeleton />}>
            <UserMenu />
          </Suspense>
        </div>
      </aside>
      <main className="flex-1 lg:pl-64">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">{children}</div>
      </main>
    </div>
  );
}

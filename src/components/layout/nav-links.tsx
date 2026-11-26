"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NavIcon, type NavItem } from "./nav-items";

function isActive(pathname: string, item: NavItem, items: NavItem[]) {
  if (pathname === item.href) return true;
  // Highlight the most specific matching item only (e.g. "Submit Ticket" over "My Tickets").
  const matches = items.filter((i) => pathname.startsWith(`${i.href}/`) || pathname === i.href);
  const best = matches.sort((a, b) => b.href.length - a.href.length)[0];
  return best?.href === item.href;
}

export function NavLinks({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  return <NavList items={items} pathname={pathname} />;
}

export function NavList({ items, pathname }: { items: NavItem[]; pathname?: string }) {
  return (
    <ul className="flex gap-1 overflow-x-auto lg:flex-col">
      {items.map((item) => {
        const active = pathname ? isActive(pathname, item, items) : false;
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              className={`flex items-center gap-3 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition ${
                active ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <NavIcon name={item.icon} className={active ? "text-indigo-600" : "text-slate-400"} />
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

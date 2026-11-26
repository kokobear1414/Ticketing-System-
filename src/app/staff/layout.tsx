import { AppShell } from "@/components/layout/app-shell";

// Role checks happen in each page and server action via requireRole/authorize (lib/dal.ts).
export default function StaffLayout({ children }: LayoutProps<"/staff">) {
  return <AppShell role="STAFF">{children}</AppShell>;
}

import Link from "next/link";
import { UserForm } from "@/components/users/user-form";
import { PageHeader } from "@/components/ui/page-header";
import { cardClass } from "@/components/ui/styles";
import { requireRole } from "@/lib/dal";

// FR-03
export default async function NewUserPage() {
  await requireRole("ADMIN");
  return (
    <div className="max-w-2xl">
      <Link href="/admin/users" className="text-sm font-medium text-slate-500 hover:text-indigo-600">
        ← Users
      </Link>
      <div className="mt-3">
        <PageHeader title="Create user" description="New users can log in immediately with the password you set." />
      </div>
      <div className={`${cardClass} p-6`}>
        <UserForm />
      </div>
    </div>
  );
}

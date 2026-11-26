import Link from "next/link";
import { notFound } from "next/navigation";
import { UserForm } from "@/components/users/user-form";
import { PageHeader } from "@/components/ui/page-header";
import { cardClass } from "@/components/ui/styles";
import { requireRole } from "@/lib/dal";
import { getUser } from "@/services/users";

// FR-03: edit details, change role, reset password, deactivate.
export default async function EditUserPage({ params }: PageProps<"/admin/users/[id]">) {
  const admin = await requireRole("ADMIN");
  const { id } = await params;
  const user = await getUser(Number(id));
  if (!user) notFound();

  return (
    <div className="max-w-2xl">
      <Link href="/admin/users" className="text-sm font-medium text-slate-500 hover:text-indigo-600">
        ← Users
      </Link>
      <div className="mt-3">
        <PageHeader title={user.name} description={user.email} />
      </div>
      <div className={`${cardClass} p-6`}>
        <UserForm user={user} isSelf={user.id === admin.id} />
      </div>
    </div>
  );
}

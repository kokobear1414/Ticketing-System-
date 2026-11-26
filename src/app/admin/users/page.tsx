import Link from "next/link";
import { Badge } from "@/components/ui/badges";
import { PageHeader } from "@/components/ui/page-header";
import { buttonClass, cardClass } from "@/components/ui/styles";
import { requireRole } from "@/lib/dal";
import { formatDate, label } from "@/lib/format";
import { listUsers } from "@/services/users";

// FR-03
export default async function AdminUsersPage() {
  await requireRole("ADMIN");
  const users = await listUsers();

  return (
    <>
      <PageHeader
        title="Users"
        description="Create accounts and manage who can access the help desk."
        actions={
          <Link href="/admin/users/new" className={buttonClass.primary}>
            + New user
          </Link>
        }
      />

      <div className={`${cardClass} overflow-x-auto`}>
        <table className="w-full min-w-[40rem] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Joined</th>
              <th className="px-4 py-3">
                <span className="sr-only">Edit</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((user) => (
              <tr key={user.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-medium text-slate-900">{user.name}</td>
                <td className="px-4 py-3 text-slate-600">{user.email}</td>
                <td className="px-4 py-3 text-slate-600">{label(user.role)}</td>
                <td className="px-4 py-3">
                  {user.is_active ? <Badge tone="emerald">Active</Badge> : <Badge tone="rose">Deactivated</Badge>}
                </td>
                <td className="px-4 py-3 text-slate-500">{formatDate(user.created_at)}</td>
                <td className="px-4 py-3 text-right">
                  <Link href={`/admin/users/${user.id}`} className="font-medium text-indigo-600 hover:text-indigo-700">
                    Edit
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

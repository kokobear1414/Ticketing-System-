import Link from "next/link";
import { buttonClass } from "./styles";

export function NotFoundMessage({ href = "/" }: { href?: string }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-24 text-center">
      <p className="font-mono text-sm text-indigo-600">404</p>
      <h1 className="mt-2 text-2xl font-semibold text-slate-900">Page not found</h1>
      <p className="mt-2 text-sm text-slate-500">This page does not exist or you do not have access to it.</p>
      <Link href={href} className={`${buttonClass.primary} mt-6`}>
        Go to dashboard
      </Link>
    </div>
  );
}

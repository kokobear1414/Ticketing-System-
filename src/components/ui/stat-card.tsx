import Link from "next/link";
import { cardClass } from "./styles";

const ACCENTS = {
  indigo: "bg-indigo-500",
  sky: "bg-sky-500",
  amber: "bg-amber-500",
  emerald: "bg-emerald-500",
  violet: "bg-violet-500",
  slate: "bg-slate-400",
};

export function StatCard({
  label,
  value,
  hint,
  href,
  accent = "indigo",
}: {
  label: string;
  value: number;
  hint?: string;
  href?: string;
  accent?: keyof typeof ACCENTS;
}) {
  const content = (
    <>
      <div className="flex items-center gap-2">
        <span className={`h-2 w-2 rounded-full ${ACCENTS[accent]}`} />
        <p className="text-sm font-medium text-slate-500">{label}</p>
      </div>
      <p className="mt-2 text-3xl font-semibold tabular-nums text-slate-900">{value}</p>
      {hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
    </>
  );
  return href ? (
    <Link href={href} className={`${cardClass} block p-5 transition hover:border-indigo-300 hover:shadow`}>
      {content}
    </Link>
  ) : (
    <div className={`${cardClass} p-5`}>{content}</div>
  );
}

// Shared Tailwind class strings so forms and buttons look the same everywhere.

export const inputClass =
  "block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:bg-slate-100";

export const labelClass = "mb-1 block text-sm font-medium text-slate-700";

const buttonBase =
  "inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-60";

export const buttonClass = {
  primary: `${buttonBase} bg-indigo-600 text-white hover:bg-indigo-700 focus:ring-indigo-500`,
  secondary: `${buttonBase} border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 focus:ring-slate-400`,
  success: `${buttonBase} bg-emerald-600 text-white hover:bg-emerald-700 focus:ring-emerald-500`,
  danger: `${buttonBase} bg-rose-600 text-white hover:bg-rose-700 focus:ring-rose-500`,
};

export const cardClass = "rounded-xl border border-slate-200 bg-white shadow-sm";

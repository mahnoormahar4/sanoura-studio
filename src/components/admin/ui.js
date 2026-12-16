export const inputCls =
  "w-full rounded-xl bg-cream px-3 py-2 text-sm outline-none ring-1 ring-blush/60 focus:ring-lavender-deep";

export const btnPrimary =
  "rounded-full bg-lavender-deep px-5 py-2 text-xs font-semibold text-white transition hover:-translate-y-0.5 disabled:opacity-50";

export const btnGhost =
  "rounded-full bg-cream px-4 py-2 text-xs font-medium ring-1 ring-blush/60 transition hover:bg-blush/40 disabled:opacity-50";

export const fmtDate = (d) =>
  new Date(d).toLocaleString("en-PK", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
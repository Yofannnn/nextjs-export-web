const button = `inline-flex cursor-pointer items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg disabled:cursor-not-allowed disabled:opacity-50`;
export const buttonPrimary = `${button} bg-crane text-ink hover:bg-gold-400`;
export const buttonSecondary = `${button} border border-line-strong text-fg hover:bg-page-alt`;
export const buttonSmall = "inline-flex items-center gap-1.5 rounded-md border border-line px-3 py-1.5 text-xs font-semibold text-fg transition-colors hover:border-line-strong hover:bg-page-alt";
export const buttonDanger = "text-red-700 dark:text-red-300";
export const textLink = "text-fg underline decoration-crane decoration-2 underline-offset-4";
export const checkbox = "size-4 accent-leaf";
export const actionBar = "sticky bottom-0 -mx-4 flex flex-wrap items-center gap-3 border-t border-line bg-page/90 px-4 py-3 backdrop-blur sm:-mx-8 sm:px-8";
export const iconButton = `inline-flex size-8 cursor-pointer items-center justify-center rounded-md border border-line text-fg-soft hover:bg-page-alt hover:text-fg disabled:cursor-not-allowed disabled:opacity-40`;

export const badge = {
  green: "bg-emerald-100 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-200",
  yellow: "bg-gold-100 text-amber-900 dark:bg-crane/15 dark:text-crane",
  blue: "bg-sky-100 text-sky-900 dark:bg-sky-400/15 dark:text-sky-200",
  violet: "bg-violet-100 text-violet-900 dark:bg-violet-400/15 dark:text-violet-200",
  red: "bg-rose-100 text-rose-800 dark:bg-rose-400/15 dark:text-rose-200",
  gray: "bg-page-alt text-fg-soft",
};

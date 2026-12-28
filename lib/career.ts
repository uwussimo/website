// Display helpers for startups and work history. The data itself lives in
// the database; see lib/content.ts.

export const statusLabels: Record<string, string> = {
  // live and still being built, day to day
  building: "building now",
  active: "live",
  stealth: "stealth",
  discontinued: "ended",
  acquired: "acquired",
};

/**
 * Dates are "YYYY" or "YYYY-MM"; the more precise they are, the more precise
 * the duration shown. `endDate: "present"` means still there; leave it empty
 * when the role is over but the date isn't known. Entries without dates fall
 * back to the free-form `whenLabel`.
 */
type Dated = {
  startDate: string | null;
  endDate: string | null;
  whenLabel: string | null;
};

const MONTHS = [
  "jan",
  "feb",
  "mar",
  "apr",
  "may",
  "jun",
  "jul",
  "aug",
  "sep",
  "oct",
  "nov",
  "dec",
];

function formatDate(value: string): string {
  if (value === "present") return "now";
  const [year, month] = value.split("-");
  return month ? `${MONTHS[Number(month) - 1]} ${year}` : year;
}

export function formatPeriod({ startDate, endDate, whenLabel }: Dated): string {
  if (!startDate) return whenLabel ?? "";
  if (!endDate) return formatDate(startDate);
  const from = formatDate(startDate);
  const to = formatDate(endDate);
  return from === to ? from : `${from} — ${to}`;
}

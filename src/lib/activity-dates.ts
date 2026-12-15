import type { Activity } from "@/types/activity";

type Dates = Pick<Activity, "startDate" | "endDate">;

// Local date components, not toISOString (which is UTC-based and can shift the
// calendar date by a day for UK users during BST, e.g. just after local midnight).
export function toLocalDateStr(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// The next date that matters: the first day if it hasn't started yet, otherwise the
// last day. Sorting on startDate alone buries a one-off event this week beneath
// everything that has been running for months.
function nextKeyDate(activity: Dates, today: string): string {
  const start = activity.startDate.slice(0, 10);
  return start >= today ? start : activity.endDate.slice(0, 10);
}

/** Soonest first. Ties go to the most recently started, so seasonal events beat year-round ones. */
export function compareBySoonest(a: Dates, b: Dates, today: string): number {
  return (
    nextKeyDate(a, today).localeCompare(nextKeyDate(b, today)) ||
    b.startDate.localeCompare(a.startDate)
  );
}

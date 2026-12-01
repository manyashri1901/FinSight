// Date strings are split by hand: new Date("2026-11-01") is midnight UTC,
// which shows as the previous day in time zones behind UTC.

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** "2026-11" -> "November 2026" */
export function formatMonthName(month: string): string {
  const [year, number] = month.split("-");
  return `${MONTHS[Number(number) - 1]} ${year}`;
}

/** "2026-11" -> "Nov" */
export function formatMonthShort(month: string): string {
  const [, number] = month.split("-");
  return MONTHS[Number(number) - 1]?.slice(0, 3) ?? month;
}

/** "2026-11-03" -> "3 Nov 2026" */
export function formatDay(date: string): string {
  const [year, month, day] = date.split("-");
  return `${Number(day)} ${formatMonthShort(`${year}-${month}`)} ${year}`;
}

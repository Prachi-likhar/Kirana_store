/**
 * Get YYYY-MM-DD in the shop's configured timezone (default Asia/Kolkata).
 */
export function todayInTz(tz = 'Asia/Kolkata', date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return `${map.year}-${map.month}-${map.day}`;
}

/**
 * First day of the month (YYYY-MM-01) for payroll period keys.
 */
export function periodMonthStart(dateStr) {
  return `${dateStr.slice(0, 7)}-01`;
}

/**
 * Number of calendar days in a given YYYY-MM.
 */
export function daysInMonth(yearMonth) {
  const [year, month] = yearMonth.split('-').map(Number);
  return new Date(year, month, 0).getDate();
}

export const IST_TIMEZONE = 'Asia/Kolkata';

const istDateFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: IST_TIMEZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/**
 * Returns today's date in Asia/Kolkata as YYYY-MM-DD.
 */
export function getTodayIST(now: Date = new Date()): string {
  return istDateFormatter.format(now);
}

/**
 * Returns the current billing month in Asia/Kolkata as YYYY-MM.
 */
export function getCurrentBillingMonthIST(now: Date = new Date()): string {
  return getTodayIST(now).slice(0, 7);
}

/**
 * Returns number of days in a 1-indexed calendar month (month: 1..12).
 */
export function getDaysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/**
 * Computes the effective due date (YYYY-MM-DD) for a billingMonth (YYYY-MM)
 * and dueDay (1..31), clamping days 29-31 for shorter months.
 */
export function computeDueDateForMonth(billingMonth: string, dueDay: number): string {
  const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(billingMonth);
  if (!match) {
    throw new Error(`Invalid billing month: ${billingMonth}`);
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const maxDay = getDaysInMonth(year, month);
  const clampedDay = Math.min(Math.max(1, Math.trunc(dueDay)), maxDay);
  const dd = String(clampedDay).padStart(2, '0');
  return `${match[1]}-${match[2]}-${dd}`;
}

/**
 * Formats YYYY-MM-DD as DD/MM/YYYY for Indian readability.
 */
export function formatDisplayDate(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

/**
 * Formats YYYY-MM as a human-readable month label (e.g. "Dec 2026").
 */
export function formatMonthLabel(billingMonth: string): string {
  const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(billingMonth);
  if (!match) return billingMonth;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  return new Intl.DateTimeFormat('en-IN', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(year, month, 1)));
}

/**
 * Formats an integer INR amount using Indian numbering grouping (e.g. ₹1,200).
 */
export function formatINR(amount: number): string {
  return `₹${new Intl.NumberFormat('en-IN').format(amount)}`;
}

/**
 * Returns true when an unpaid fee record's due date is strictly before todayIST.
 */
export function isOverdue(status: 'paid' | 'unpaid', dueDate: string, todayIST: string): boolean {
  return status === 'unpaid' && dueDate < todayIST;
}

/**
 * Returns true when an unpaid fee record is due today in IST.
 */
export function isDueToday(status: 'paid' | 'unpaid', dueDate: string, todayIST: string): boolean {
  return status === 'unpaid' && dueDate === todayIST;
}

/**
 * Shifts a YYYY-MM billing month by deltaMonths (e.g. -1 or +1).
 */
export function shiftBillingMonth(billingMonth: string, deltaMonths: number): string {
  const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(billingMonth);
  if (!match) {
    throw new Error(`Invalid billing month: ${billingMonth}`);
  }
  const year = Number(match[1]);
  const monthZero = Number(match[2]) - 1;
  const d = new Date(Date.UTC(year, monthZero + deltaMonths, 1));
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

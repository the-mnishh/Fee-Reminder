import { formatDisplayDate, formatINR, formatMonthLabel } from './dates';

export interface ReminderParams {
  whatsappNumber: string;
  studentName: string;
  amountInr: number;
  dueDate: string;
  billingMonth: string;
}

/**
 * Builds a polite pre-filled WhatsApp wa.me link without auto-sending.
 */
export function buildWhatsAppReminderUrl(params: ReminderParams): string {
  const digits = params.whatsappNumber.replace(/[^\d]/g, '');
  const monthLabel = formatMonthLabel(params.billingMonth);
  const dueDisplay = formatDisplayDate(params.dueDate);
  const amountDisplay = formatINR(params.amountInr);
  const message = `Hello, a gentle reminder that ${params.studentName}'s tuition fee of ${amountDisplay} for ${monthLabel} is due on ${dueDisplay}. Please share a confirmation once paid. Thank you!`;

  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

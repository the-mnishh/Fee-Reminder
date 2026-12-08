import { describe, expect, it } from 'vitest';
import {
  computeDueDateForMonth,
  formatDisplayDate,
  formatINR,
  formatMonthLabel,
  getCurrentBillingMonthIST,
  getTodayIST,
  isDueToday,
  isOverdue,
  shiftBillingMonth,
} from '@/lib/dates';
import {
  authSchema,
  markFeeStatusSchema,
  normalizeWhatsAppNumber,
  studentInputSchema,
} from '@/lib/validation';
import { buildWhatsAppReminderUrl } from '@/lib/whatsapp';

describe('IST date helpers', () => {
  it('computes Asia/Kolkata date regardless of UTC boundary', () => {
    const lateUtc = new Date('2026-12-05T20:00:00Z');
    expect(getTodayIST(lateUtc)).toBe('2026-12-06');
    expect(getCurrentBillingMonthIST(lateUtc)).toBe('2026-12');

    const yearBoundaryUtc = new Date('2026-12-31T19:00:00Z');
    expect(getTodayIST(yearBoundaryUtc)).toBe('2027-01-01');
    expect(getCurrentBillingMonthIST(yearBoundaryUtc)).toBe('2027-01');
  });

  it('clamps due days 29-31 for short months', () => {
    expect(computeDueDateForMonth('2026-02', 31)).toBe('2026-02-28');
    expect(computeDueDateForMonth('2026-02', 29)).toBe('2026-02-28');
    expect(computeDueDateForMonth('2026-02', 28)).toBe('2026-02-28');
    expect(computeDueDateForMonth('2024-02', 31)).toBe('2024-02-29');
    expect(computeDueDateForMonth('2024-02', 29)).toBe('2024-02-29');
    expect(computeDueDateForMonth('2026-04', 31)).toBe('2026-04-30');
    expect(computeDueDateForMonth('2026-04', 30)).toBe('2026-04-30');
    expect(computeDueDateForMonth('2026-12', 31)).toBe('2026-12-31');
  });

  it('checks overdue and due-today logic against IST date', () => {
    expect(isOverdue('unpaid', '2026-12-04', '2026-12-05')).toBe(true);
    expect(isOverdue('unpaid', '2026-12-05', '2026-12-05')).toBe(false);
    expect(isOverdue('paid', '2026-12-01', '2026-12-05')).toBe(false);
    expect(isDueToday('unpaid', '2026-12-05', '2026-12-05')).toBe(true);
    expect(isDueToday('paid', '2026-12-05', '2026-12-05')).toBe(false);
  });

  it('formats dates, INR, and shifts billing months', () => {
    expect(formatDisplayDate('2026-12-05')).toBe('05/12/2026');
    expect(formatINR(1500)).toBe('₹1,500');
    expect(formatMonthLabel('2026-12')).toBe('Dec 2026');
    expect(shiftBillingMonth('2026-01', -1)).toBe('2025-12');
    expect(shiftBillingMonth('2026-12', 1)).toBe('2027-01');
  });
});

describe('validation and WhatsApp helpers', () => {
  it('validates and normalizes student, auth, and fee status inputs', () => {
    expect(normalizeWhatsAppNumber('+91 98123-45678')).toBe('919812345678');

    const validStudent = studentInputSchema.safeParse({
      name: '  Aarav Sharma  ',
      whatsappNumber: '+91 98123 45678',
      monthlyFeeInr: '1200',
      dueDay: '31',
    });
    expect(validStudent.success).toBe(true);
    if (validStudent.success) {
      expect(validStudent.data).toEqual({
        name: 'Aarav Sharma',
        whatsappNumber: '919812345678',
        monthlyFeeInr: 1200,
        dueDay: 31,
      });
    }

    expect(
      studentInputSchema.safeParse({
        name: 'Diya',
        whatsappNumber: '12345',
        monthlyFeeInr: 800,
        dueDay: 5,
      }).success
    ).toBe(false);

    expect(
      studentInputSchema.safeParse({
        name: 'Diya',
        whatsappNumber: '919812345678',
        monthlyFeeInr: 800,
        dueDay: 32,
      }).success
    ).toBe(false);

    expect(
      authSchema.safeParse({ email: 'tutor@example.com', password: 'secret' }).success
    ).toBe(true);
    expect(
      authSchema.safeParse({ email: 'bad-email', password: '123' }).success
    ).toBe(false);

    expect(
      markFeeStatusSchema.safeParse({
        recordId: '550e8400-e29b-41d4-a716-446655440000',
        status: 'paid',
        paidDate: '2026-12-05',
      }).success
    ).toBe(true);

    expect(
      markFeeStatusSchema.safeParse({
        recordId: '550e8400-e29b-41d4-a716-446655440000',
        status: 'paid',
        paidDate: null,
      }).success
    ).toBe(false);
  });

  it('builds a polite wa.me reminder link', () => {
    const url = buildWhatsAppReminderUrl({
      whatsappNumber: '919812345678',
      studentName: 'Aarav',
      amountInr: 1200,
      dueDate: '2026-12-05',
      billingMonth: '2026-12',
    });
    expect(url.startsWith('https://wa.me/919812345678?text=')).toBe(true);
    const decoded = decodeURIComponent(url.split('?text=')[1]);
    expect(decoded).toContain('Aarav');
    expect(decoded).toContain('₹1,200');
    expect(decoded).toContain('05/12/2026');
    expect(decoded).toContain('Dec 2026');
  });
});

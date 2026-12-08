import { z } from 'zod';

/**
 * Normalizes a WhatsApp phone input (e.g. "+91 98123-45678") to digits only.
 */
export function normalizeWhatsAppNumber(raw: string): string {
  return raw.replace(/[\s\-()+]/g, '');
}

export const authSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters.')
    .max(128, 'Password is too long.'),
});

export const studentInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Student name is required.')
    .max(120, 'Student name must be 120 characters or fewer.'),
  whatsappNumber: z
    .string()
    .trim()
    .transform(normalizeWhatsAppNumber)
    .refine(
      (val) => /^[1-9][0-9]{9,14}$/.test(val),
      'Enter 10 to 15 digits including country code (e.g. 919812345678).'
    ),
  monthlyFeeInr: z.coerce
    .number({ error: 'Enter a valid monthly fee in ₹.' })
    .int('Monthly fee must be a whole number.')
    .min(1, 'Monthly fee must be at least ₹1.')
    .max(10_000_000, 'Monthly fee is too large.'),
  dueDay: z.coerce
    .number({ error: 'Enter a due day between 1 and 31.' })
    .int('Due day must be a whole number.')
    .min(1, 'Due day must be between 1 and 31.')
    .max(31, 'Due day must be between 1 and 31.'),
});

export const billingMonthSchema = z
  .string()
  .regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Billing month must be in YYYY-MM format.');

export const isoDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format.')
  .refine((val) => {
    const [y, m, d] = val.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    return (
      dt.getUTCFullYear() === y &&
      dt.getUTCMonth() === m - 1 &&
      dt.getUTCDate() === d
    );
  }, 'Please enter a valid calendar date.');

export const markFeeStatusSchema = z
  .object({
    recordId: z.string().uuid('Invalid fee record ID.'),
    status: z.enum(['paid', 'unpaid']),
    paidDate: z.string().nullable().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.status === 'paid') {
      if (!data.paidDate) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['paidDate'],
          message: 'Payment date is required when marking a fee as paid.',
        });
        return;
      }
      const parsed = isoDateSchema.safeParse(data.paidDate);
      if (!parsed.success) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['paidDate'],
          message: parsed.error.issues[0]?.message ?? 'Invalid payment date.',
        });
      }
    }
  });

export type AuthInput = z.infer<typeof authSchema>;
export type StudentInput = z.infer<typeof studentInputSchema>;
export type MarkFeeStatusInput = z.infer<typeof markFeeStatusSchema>;

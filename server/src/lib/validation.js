import { z } from 'zod';
import { SERVICE_MAP } from './services.js';

export { SERVICE_MAP };

export const PATIENT_MAP = { new: 'NEW', returning: 'RETURNING' };

export const SUBJECT_MAP = {
  appointment: 'APPOINTMENT',
  treatment: 'TREATMENT',
  prices: 'PRICES',
  results: 'RESULTS',
  records: 'RECORDS',
  feedback: 'FEEDBACK',
  other: 'OTHER',
};

export const phoneRegex = /^[+\d][\d\s()-]{8,20}$/;

// --- Shared field rules --------------------------------------------------
// Each returns a plain zod string, so callers can chain .min() and friends.

// Text that ends up in an email subject or a one-line display (names,
// titles): no control characters, so a line break in a name can't forge
// email headers.
export const singleLine = (max) =>
  z
    .string()
    .trim()
    .max(max)
    // oxlint-disable-next-line no-control-regex -- matching control characters is the point
    .regex(/^[^\u0000-\u001F\u007F]*$/, 'Please remove line breaks and special characters');

// Free text such as messages and bios: line breaks and tabs are fine, other
// control characters are not.
export const multiLine = (max) =>
  z
    .string()
    .trim()
    .max(max)
    // oxlint-disable-next-line no-control-regex -- matching control characters is the point
    .regex(/^[^\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]*$/, 'Please remove special characters');

// A link shown on the public site (social profiles): http(s) only, so a
// stored link can never be `javascript:` code.
export const webUrl = z
  .string()
  .trim()
  .max(500)
  .regex(/^https?:\/\/[^\s"'<>]+$/i, 'Please enter a link starting with https://');

// An image shown on the public site: one we uploaded (/uploads/…), one that
// ships with the site (/img/…), or an https image elsewhere.
export const imageUrl = z
  .string()
  .trim()
  .max(500)
  .regex(/^(\/(uploads|img)\/[\w-]+\.(jpe?g|png|webp|svg)|https:\/\/[^\s"'<>]+)$/i, 'Please upload an image, or use an https:// image link');

// Strict YYYY-MM-DD (what <input type="date"> sends), and a real calendar
// date, so it can be compared as a string and used as a lock key.
export const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Please choose a valid date')
  .refine((v) => {
    const d = new Date(`${v}T00:00:00Z`);
    return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(v);
  }, 'Please choose a valid date');

export const bookingSchema = z.object({
  fullName: singleLine(120).min(2, 'Please enter your full name'),
  phone: z.string().trim().regex(phoneRegex, 'Please enter a valid phone number'),
  email: z.string().trim().max(254).email('Please enter a valid email address').optional().or(z.literal('')),
  patientType: z.enum(Object.keys(PATIENT_MAP)).optional().or(z.literal('')),
  service: z.enum(Object.keys(SERVICE_MAP), { errorMap: () => ({ message: 'Please choose what you need' }) }),
  preferredDate: isoDate,
  // Not z.coerce: that turns '' and null into 0, which is a real slot.
  slotHour: z.preprocess(
    (v) => (v === '' || v == null ? undefined : Number(v)),
    z
      .number({ required_error: 'Please choose a time', invalid_type_error: 'Please choose a time' })
      .int('Please choose a time')
      .min(0, 'Please choose a time')
      .max(23, 'Please choose a time')
  ),
  message: multiLine(2000).optional().or(z.literal('')),
  consentGiven: z.coerce.boolean().refine((v) => v === true, 'Please agree so we can contact you'),
});

export const contactSchema = z.object({
  fullName: singleLine(120).min(2, 'Please enter your name'),
  email: z.string().trim().max(254).email('Please enter a valid email address'),
  phone: z.string().trim().regex(phoneRegex).optional().or(z.literal('')),
  subject: z.enum(Object.keys(SUBJECT_MAP), { errorMap: () => ({ message: 'Please choose a subject' }) }),
  message: multiLine(4000).min(5, 'Please write a short message'),
  consentGiven: z.coerce.boolean().refine((v) => v === true, 'Please agree so we can reply to you'),
});

export function zodIssuesToFieldErrors(error) {
  const out = {};
  for (const issue of error.issues) {
    const key = issue.path[0];
    if (key && !out[key]) out[key] = issue.message;
  }
  return out;
}

import { z } from 'zod';

// Weekly opening hours, as stored in SiteSettings.openingHours: seven entries,
// Sunday first (matching Date#getUTCDay), each { open, close } in whole clinic
// hours (close is exclusive: 17 means "until 17:00") or null when closed.
export const DEFAULT_OPENING_HOURS = [
  null,
  { open: 8, close: 17 },
  { open: 8, close: 17 },
  { open: 8, close: 17 },
  { open: 8, close: 17 },
  { open: 8, close: 17 },
  { open: 8, close: 13 },
];

const daySchema = z
  .object({
    open: z.number().int().min(0).max(23),
    close: z.number().int().min(1).max(24),
  })
  .refine((d) => d.open < d.close, 'Closing time must be after opening time')
  .nullable();

export const openingHoursSchema = z.array(daySchema).length(7);

// Hours for a YYYY-MM-DD date, or null if the clinic is closed that day.
// Falls back to the defaults if the stored value is ever malformed.
export function hoursForDate(openingHours, date) {
  const week = openingHoursSchema.safeParse(openingHours).success ? openingHours : DEFAULT_OPENING_HOURS;
  return week[new Date(`${date}T00:00:00Z`).getUTCDay()];
}

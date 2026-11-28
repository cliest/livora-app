import { z } from 'zod';

// Weekly opening hours, as stored in SiteSettings.openingHours: seven entries,
// Sunday first (matching Date#getUTCDay), each { open, close } in whole clinic
// hours (close is exclusive: 17 means "until 17:00", 24 means midnight) or
// null when closed. Livora is open 24 hours, 7 days a week (since 28 November
// 2026), so the default is { open: 0, close: 24 } every day: 24 booking slots.
const ALL_DAY = { open: 0, close: 24 };
export const DEFAULT_OPENING_HOURS = [ALL_DAY, ALL_DAY, ALL_DAY, ALL_DAY, ALL_DAY, ALL_DAY, ALL_DAY];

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

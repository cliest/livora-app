import { createRouter } from '../lib/router.js';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { requireAdmin } from '../lib/auth.js';
import { getOrCreateSettings, SETTINGS_ID } from '../lib/settings.js';
import { openingHoursSchema } from '../lib/hours.js';
import { singleLine, webUrl, phoneRegex } from '../lib/validation.js';

export const settingsRouter = createRouter();

const settingsSchema = z.object({
  // Shown on every page and used in tel:/wa.me links, so held to the same
  // phone format as the forms: digits, spaces, + ( ) - only.
  phoneDisplay: z.string().trim().regex(phoneRegex),
  phoneDial: z.string().trim().regex(phoneRegex),
  email: z.string().trim().max(254).email(),
  addressLine1: singleLine(160).min(1),
  addressLine2: singleLine(160).min(1),
  facebookUrl: webUrl.optional().or(z.literal('')),
  instagramUrl: webUrl.optional().or(z.literal('')),
  tiktokUrl: webUrl.optional().or(z.literal('')),
  openingHours: openingHoursSchema,
});

// GET /api/settings — public, read by every page that shows contact details
settingsRouter.get('/', async (req, res) => {
  const settings = await getOrCreateSettings();
  res.json({ ok: true, settings });
});

// PATCH /api/settings — admin only
settingsRouter.patch('/', requireAdmin, async (req, res) => {
  const parsed = settingsSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(422).json({ ok: false, error: 'Please check the form for errors.' });

  const data = { ...parsed.data };
  for (const key of ['facebookUrl', 'instagramUrl', 'tiktokUrl']) {
    if (data[key] === '') data[key] = null;
  }

  const settings = await prisma.siteSettings.upsert({
    where: { id: SETTINGS_ID },
    update: data,
    create: { id: SETTINGS_ID, ...data },
  });
  res.json({ ok: true, settings });
});

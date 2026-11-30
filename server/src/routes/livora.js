import crypto from 'node:crypto';
import { createRouter } from '../lib/router.js';
import { prisma, isNotFoundError } from '../lib/prisma.js';
import { ACTIVE_STATUSES, slotLabel } from '../lib/slots.js';
import { SERVICE_LABEL, departmentOf } from '../lib/services.js';
import { settingsRouter } from './settings.js';
import { pricesRouter, pricesAdminRouter } from './prices.js';
import { teamAdminRouter } from './team.js';
import { testimonialsAdminRouter } from './testimonials.js';
import { accreditationsAdminRouter } from './accreditations.js';
import { uploadsRouter } from './uploads.js';
import { bookingsRouter } from './bookings.js';
import { contactRouter } from './contact.js';

// The clinic's Livora system collects website bookings from here, every minute, from the clinic's main computer.
// It reaches out to the website (so nothing at the clinic is open to the internet), with a private key that both
// sides share: LIVORA_SYNC_KEY here, and the same key in Livora's Settings > Website bookings.
//
//   GET  /api/integrations/livora/bookings                 bookings Livora has not collected yet (oldest first),
//                                                          past dates included: the clinic decides what to do with them
//   POST /api/integrations/livora/bookings/:id/received    { livoraRef }: Livora has it; it is not sent again
//
// The same key also lets Livora manage the website's content, so the clinic edits the site from the program it
// already uses (Livora > Website) instead of a separate dashboard. /manage/... mounts the website's own content
// routes unchanged; their admin check (requireAdmin) accepts a request that passed this key check:
//
//   /api/integrations/livora/manage/settings        GET, PATCH   contact details and opening hours
//   /api/integrations/livora/manage/prices          GET; POST/PATCH/DELETE categories and items
//   /api/integrations/livora/manage/team            GET, POST, PATCH /:id, DELETE /:id
//   /api/integrations/livora/manage/testimonials    (same)
//   /api/integrations/livora/manage/accreditations  (same)
//   /api/integrations/livora/manage/uploads         POST a photo (multipart "file")
//   /api/integrations/livora/manage/bookings        GET list, PATCH /:id status (confirmed or declined in Livora)
//   /api/integrations/livora/manage/contact         GET list, PATCH /:id status and staff notes
//
// The website's own staff accounts (sign-in, two-step, users) are never reachable this way.
//
// Without LIVORA_SYNC_KEY set, these answer 404 as if they did not exist.
export const livoraRouter = createRouter();

const KEY = process.env.LIVORA_SYNC_KEY || '';

livoraRouter.use((req, res, next) => {
  if (!KEY) return res.status(404).json({ ok: false, error: 'Not found' });
  const given = (req.get('authorization') || '').replace(/^Bearer\s+/i, '');
  const a = Buffer.from(given);
  const b = Buffer.from(KEY);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return res.status(401).json({ ok: false, error: 'Wrong key' });
  // Read by requireAdmin (lib/auth.js): the clinic's Livora program, holding the shared key, acts as staff.
  req.viaLivora = true;
  next();
});

// Content management for the Livora program (see the top of this file).
const manageRouter = createRouter();
manageRouter.use('/settings', settingsRouter);
manageRouter.use('/prices', pricesRouter);
manageRouter.use('/prices', pricesAdminRouter);
manageRouter.use('/team', teamAdminRouter);
manageRouter.use('/testimonials', testimonialsAdminRouter);
manageRouter.use('/accreditations', accreditationsAdminRouter);
manageRouter.use('/uploads', uploadsRouter);
manageRouter.use('/bookings', bookingsRouter);
manageRouter.use('/contact', contactRouter);
livoraRouter.use('/manage', manageRouter);

// GET /api/integrations/livora/bookings — Livora sync: bookings not collected yet (see the top of this file)
livoraRouter.get('/bookings', async (req, res) => {
  const rows = await prisma.bookingRequest.findMany({
    where: { sentToLivoraAt: null, status: { in: ACTIVE_STATUSES } },
    orderBy: { createdAt: 'asc' },
    take: 50,
  });
  res.json({
    ok: true,
    bookings: rows.map((b) => ({
      id: b.id,
      createdAt: b.createdAt,
      fullName: b.fullName,
      phone: b.phone,
      email: b.email,
      patientType: b.patientType, // NEW, RETURNING or null
      service: b.service,
      serviceLabel: SERVICE_LABEL[b.service] ?? b.service,
      department: departmentOf(b.service), // urgent, medical, dental or other
      emergency: b.service === 'EMERGENCY',
      preferredDate: b.preferredDate.toISOString().slice(0, 10),
      slotHour: b.slotHour, // start hour in clinic time, or null (old bookings with a time band instead)
      slotLabel: b.slotHour == null ? null : slotLabel(b.slotHour),
      preferredTime: b.preferredTime, // old bookings only
      message: b.message,
      status: b.status,
    })),
  });
});

// POST /api/integrations/livora/bookings/:id/received — Livora sync: mark a booking as collected
livoraRouter.post('/bookings/:id/received', async (req, res) => {
  const livoraRef = typeof req.body?.livoraRef === 'string' ? req.body.livoraRef.slice(0, 100) : null;
  try {
    await prisma.bookingRequest.update({ where: { id: req.params.id }, data: { sentToLivoraAt: new Date(), livoraRef } });
    res.json({ ok: true });
  } catch (err) {
    if (isNotFoundError(err)) return res.status(404).json({ ok: false, error: 'No such booking' });
    throw err;
  }
});

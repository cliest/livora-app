import { createRouter } from '../lib/router.js';
import { z } from 'zod';
import { prisma, isNotFoundError } from '../lib/prisma.js';
import { requireAdmin } from '../lib/auth.js';
import { singleLine, imageUrl } from '../lib/validation.js';

// Public-facing router: mounted at /api/accreditations — published only.
export const accreditationsRouter = createRouter();
// Admin CRUD router: mounted at /api/admin/accreditations — sees everything.
export const accreditationsAdminRouter = createRouter();

const accreditationSchema = z.object({
  title: singleLine(160).min(1, 'Please enter a title'),
  badgeUrl: imageUrl.optional().or(z.literal('')),
  sortOrder: z.coerce.number().int().optional(),
  published: z.coerce.boolean().optional(),
});

// GET /api/accreditations — public: published accreditation badges, in display order
accreditationsRouter.get('/', async (req, res) => {
  const items = await prisma.accreditation.findMany({
    where: { published: true },
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
  });
  res.json({ ok: true, items });
});

// GET /api/admin/accreditations — admin: every accreditation badge, published or not
accreditationsAdminRouter.get('/', requireAdmin, async (req, res) => {
  const items = await prisma.accreditation.findMany({ orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }] });
  res.json({ ok: true, items });
});

// POST /api/admin/accreditations — admin: add a accreditation badge
accreditationsAdminRouter.post('/', requireAdmin, async (req, res) => {
  const parsed = accreditationSchema.safeParse(req.body);
  if (!parsed.success) return res.status(422).json({ ok: false, error: 'Please check the form for errors.' });
  const data = { ...parsed.data };
  if (data.badgeUrl === '') data.badgeUrl = null;
  const item = await prisma.accreditation.create({ data });
  res.status(201).json({ ok: true, item });
});

// PATCH /api/admin/accreditations/:id — admin: edit a accreditation badge
accreditationsAdminRouter.patch('/:id', requireAdmin, async (req, res) => {
  const parsed = accreditationSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(422).json({ ok: false, error: 'Please check the form for errors.' });
  const data = { ...parsed.data };
  if (data.badgeUrl === '') data.badgeUrl = null;
  try {
    const item = await prisma.accreditation.update({ where: { id: req.params.id }, data });
    res.json({ ok: true, item });
  } catch (err) {
    if (!isNotFoundError(err)) throw err;
    res.status(404).json({ ok: false, error: 'Accreditation not found' });
  }
});

// DELETE /api/admin/accreditations/:id — admin: delete a accreditation badge
accreditationsAdminRouter.delete('/:id', requireAdmin, async (req, res) => {
  try {
    await prisma.accreditation.delete({ where: { id: req.params.id } });
    res.json({ ok: true });
  } catch (err) {
    if (!isNotFoundError(err)) throw err;
    res.status(404).json({ ok: false, error: 'Accreditation not found' });
  }
});

import { createRouter } from '../lib/router.js';
import { z } from 'zod';
import { prisma, isNotFoundError } from '../lib/prisma.js';
import { requireAdmin } from '../lib/auth.js';
import { singleLine, multiLine, imageUrl } from '../lib/validation.js';

// Public-facing router: mounted at /api/team — published members only.
export const teamRouter = createRouter();
// Admin CRUD router: mounted at /api/admin/team — sees everything.
export const teamAdminRouter = createRouter();

const memberSchema = z.object({
  name: singleLine(120).min(1, 'Please enter a name'),
  role: singleLine(120).min(1, 'Please enter a role'),
  bio: multiLine(1500).min(1, 'Please enter a short bio'),
  credentials: singleLine(250).min(1, 'Please enter credentials'),
  // Relative (/uploads/xxx.jpg from the admin upload endpoint, or /img/xxx.jpg
  // for the seeded photos) as well as absolute URLs are valid here.
  photoUrl: imageUrl.optional().or(z.literal('')),
  sortOrder: z.coerce.number().int().optional(),
  published: z.coerce.boolean().optional(),
});

// GET /api/team — public: published team members, in display order
teamRouter.get('/', async (req, res) => {
  const items = await prisma.teamMember.findMany({
    where: { published: true },
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
  });
  res.json({ ok: true, items });
});

// GET /api/admin/team — admin: every team member, published or not
teamAdminRouter.get('/', requireAdmin, async (req, res) => {
  const items = await prisma.teamMember.findMany({ orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }] });
  res.json({ ok: true, items });
});

// POST /api/admin/team — admin: add a team member
teamAdminRouter.post('/', requireAdmin, async (req, res) => {
  const parsed = memberSchema.safeParse(req.body);
  if (!parsed.success) return res.status(422).json({ ok: false, error: 'Please check the form for errors.' });
  const data = { ...parsed.data };
  if (data.photoUrl === '') data.photoUrl = null;
  const item = await prisma.teamMember.create({ data });
  res.status(201).json({ ok: true, item });
});

// PATCH /api/admin/team/:id — admin: edit a team member
teamAdminRouter.patch('/:id', requireAdmin, async (req, res) => {
  const parsed = memberSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(422).json({ ok: false, error: 'Please check the form for errors.' });
  const data = { ...parsed.data };
  if (data.photoUrl === '') data.photoUrl = null;
  try {
    const item = await prisma.teamMember.update({ where: { id: req.params.id }, data });
    res.json({ ok: true, item });
  } catch (err) {
    if (!isNotFoundError(err)) throw err;
    res.status(404).json({ ok: false, error: 'Team member not found' });
  }
});

// DELETE /api/admin/team/:id — admin: delete a team member
teamAdminRouter.delete('/:id', requireAdmin, async (req, res) => {
  try {
    await prisma.teamMember.delete({ where: { id: req.params.id } });
    res.json({ ok: true });
  } catch (err) {
    if (!isNotFoundError(err)) throw err;
    res.status(404).json({ ok: false, error: 'Team member not found' });
  }
});

import { createRouter } from '../lib/router.js';
import { z } from 'zod';
import { prisma, isNotFoundError, isForeignKeyError } from '../lib/prisma.js';
import { requireAdmin } from '../lib/auth.js';
import { singleLine, multiLine } from '../lib/validation.js';

// Public router: mounted at /api/prices — GET only.
export const pricesRouter = createRouter();
// Admin CRUD router: mounted at /api/admin/prices — categories + items.
// There's no draft/published state for prices, so admin reads the same
// public GET; this router only needs the write endpoints.
export const pricesAdminRouter = createRouter();

const ICONS = ['SHIELD', 'TOOTH', 'SPARKLE', 'BRACES', 'CROWN', 'BOLT', 'STETHOSCOPE', 'LAB', 'HEART', 'PILL'];

const categorySchema = z.object({
  title: singleLine(120).min(1, 'Please enter a title'),
  icon: z.enum(ICONS),
  department: z.enum(['MEDICAL', 'DENTAL']).optional(),
  note: multiLine(600).optional().or(z.literal('')),
  sortOrder: z.coerce.number().int().optional(),
});

const itemSchema = z.object({
  categoryId: z.string().trim().min(1).max(40),
  name: singleLine(160).min(1, 'Please enter a service or treatment name'),
  price: singleLine(60).min(1, 'Please enter a price, e.g. "from K350"'),
  isPopular: z.coerce.boolean().optional(),
  isEmergency: z.coerce.boolean().optional(),
  sortOrder: z.coerce.number().int().optional(),
});

async function listCategories() {
  return prisma.priceCategory.findMany({
    // Medical first, then dental (enum declaration order), then the admin's order.
    orderBy: [{ department: 'asc' }, { sortOrder: 'asc' }],
    include: { items: { orderBy: [{ sortOrder: 'asc' }] } },
  });
}

// GET /api/prices — public: every category with its prices, medical first (the dashboard reads this too)
pricesRouter.get('/', async (req, res) => {
  res.json({ ok: true, categories: await listCategories() });
});

// POST /api/admin/prices/categories — admin: add a price category
pricesAdminRouter.post('/categories', requireAdmin, async (req, res) => {
  const parsed = categorySchema.safeParse(req.body);
  if (!parsed.success) return res.status(422).json({ ok: false, error: 'Please check the form for errors.' });
  const data = { ...parsed.data };
  if (data.note === '') data.note = null;
  const category = await prisma.priceCategory.create({ data });
  res.status(201).json({ ok: true, category });
});

// PATCH /api/admin/prices/categories/:id — admin: edit a price category
pricesAdminRouter.patch('/categories/:id', requireAdmin, async (req, res) => {
  const parsed = categorySchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(422).json({ ok: false, error: 'Please check the form for errors.' });
  const data = { ...parsed.data };
  if (data.note === '') data.note = null;
  try {
    const category = await prisma.priceCategory.update({ where: { id: req.params.id }, data });
    res.json({ ok: true, category });
  } catch (err) {
    if (!isNotFoundError(err)) throw err;
    res.status(404).json({ ok: false, error: 'Price category not found' });
  }
});

// DELETE /api/admin/prices/categories/:id — admin: delete a category and all its prices
pricesAdminRouter.delete('/categories/:id', requireAdmin, async (req, res) => {
  try {
    await prisma.priceCategory.delete({ where: { id: req.params.id } });
    res.json({ ok: true });
  } catch (err) {
    if (!isNotFoundError(err)) throw err;
    res.status(404).json({ ok: false, error: 'Price category not found' });
  }
});

// POST /api/admin/prices/items — admin: add a price to a category
pricesAdminRouter.post('/items', requireAdmin, async (req, res) => {
  const parsed = itemSchema.safeParse(req.body);
  if (!parsed.success) return res.status(422).json({ ok: false, error: 'Please check the form for errors.' });
  try {
    const item = await prisma.priceItem.create({ data: parsed.data });
    res.status(201).json({ ok: true, item });
  } catch (err) {
    if (!isForeignKeyError(err)) throw err;
    res.status(422).json({ ok: false, error: 'Invalid category' });
  }
});

// PATCH /api/admin/prices/items/:id — admin: edit a price
pricesAdminRouter.patch('/items/:id', requireAdmin, async (req, res) => {
  const parsed = itemSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(422).json({ ok: false, error: 'Please check the form for errors.' });
  try {
    const item = await prisma.priceItem.update({ where: { id: req.params.id }, data: parsed.data });
    res.json({ ok: true, item });
  } catch (err) {
    if (!isNotFoundError(err)) throw err;
    res.status(404).json({ ok: false, error: 'Price item not found' });
  }
});

// DELETE /api/admin/prices/items/:id — admin: delete a price
pricesAdminRouter.delete('/items/:id', requireAdmin, async (req, res) => {
  try {
    await prisma.priceItem.delete({ where: { id: req.params.id } });
    res.json({ ok: true });
  } catch (err) {
    if (!isNotFoundError(err)) throw err;
    res.status(404).json({ ok: false, error: 'Price item not found' });
  }
});

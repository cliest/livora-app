// Testimonials API: the published quotes for the home page (/api/testimonials)
// and the dashboard's add/edit/delete (/api/admin/testimonials).
import { createRouter } from '../lib/router.js';
import { z } from 'zod';
import { prisma, isNotFoundError } from '../lib/prisma.js';
import { requireAdmin } from '../lib/auth.js';
import { singleLine, multiLine } from '../lib/validation.js';

export const testimonialsRouter = createRouter();
export const testimonialsAdminRouter = createRouter();

const testimonialSchema = z.object({
  quote: multiLine(1200).min(1, 'Please enter the quote'),
  name: singleLine(120).min(1, 'Please enter a name'),
  role: singleLine(120).min(1, 'Please enter what they came in for, e.g. "Malaria test & consultation"'),
  sortOrder: z.coerce.number().int().optional(),
  published: z.coerce.boolean().optional(),
});

// GET /api/testimonials — public: published testimonials, in display order
testimonialsRouter.get('/', async (req, res) => {
  const items = await prisma.testimonial.findMany({
    where: { published: true },
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
  });
  res.json({ ok: true, items });
});

// GET /api/admin/testimonials — admin: every testimonial, published or not
testimonialsAdminRouter.get('/', requireAdmin, async (req, res) => {
  const items = await prisma.testimonial.findMany({ orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }] });
  res.json({ ok: true, items });
});

// POST /api/admin/testimonials — admin: add a testimonial
testimonialsAdminRouter.post('/', requireAdmin, async (req, res) => {
  const parsed = testimonialSchema.safeParse(req.body);
  if (!parsed.success) return res.status(422).json({ ok: false, error: 'Please check the form for errors.' });
  const item = await prisma.testimonial.create({ data: parsed.data });
  res.status(201).json({ ok: true, item });
});

// PATCH /api/admin/testimonials/:id — admin: edit a testimonial
testimonialsAdminRouter.patch('/:id', requireAdmin, async (req, res) => {
  const parsed = testimonialSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(422).json({ ok: false, error: 'Please check the form for errors.' });
  try {
    const item = await prisma.testimonial.update({ where: { id: req.params.id }, data: parsed.data });
    res.json({ ok: true, item });
  } catch (err) {
    if (!isNotFoundError(err)) throw err;
    res.status(404).json({ ok: false, error: 'Testimonial not found' });
  }
});

// DELETE /api/admin/testimonials/:id — admin: delete a testimonial
testimonialsAdminRouter.delete('/:id', requireAdmin, async (req, res) => {
  try {
    await prisma.testimonial.delete({ where: { id: req.params.id } });
    res.json({ ok: true });
  } catch (err) {
    if (!isNotFoundError(err)) throw err;
    res.status(404).json({ ok: false, error: 'Testimonial not found' });
  }
});

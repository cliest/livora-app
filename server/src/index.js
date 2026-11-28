// Livora website API: Express app setup, security middleware, rate limits,
// route mounting and the central error handler. Started by `npm start` (on
// the VPS by systemd, see deploy/livora-api.service) behind Nginx.
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { config } from './lib/config.js';
import { bookingsRouter } from './routes/bookings.js';
import { contactRouter } from './routes/contact.js';
import { adminRouter } from './routes/admin.js';
import { settingsRouter } from './routes/settings.js';
import { teamRouter, teamAdminRouter } from './routes/team.js';
import { testimonialsRouter, testimonialsAdminRouter } from './routes/testimonials.js';
import { pricesRouter, pricesAdminRouter } from './routes/prices.js';
import { accreditationsRouter, accreditationsAdminRouter } from './routes/accreditations.js';
import { uploadsRouter } from './routes/uploads.js';
import { livoraRouter } from './routes/livora.js';

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Behind exactly one proxy (Nginx), so req.ip is the visitor's address, which
// the rate limits below key on.
app.set('trust proxy', 1);
// Don't advertise the framework in every response.
app.disable('x-powered-by');

// --- Origins -------------------------------------------------------------
// In development the site runs on whatever localhost port Vite picks.
const isLocalOrigin = (origin) => !config.isProduction && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
const isAllowedOrigin = (origin) => config.allowedOrigins.has(origin) || isLocalOrigin(origin);

app.use(
  cors({
    origin: (origin, done) => done(null, !origin || isAllowedOrigin(origin)),
    credentials: true,
  })
);

// Cross-site request check (defence in depth alongside SameSite cookies): a
// browser sends an Origin header with every state-changing request, so one
// from another website is refused before it reaches any route. Requests with
// no Origin (the Livora sync on the clinic computer, curl) aren't browser
// requests made on a visitor's behalf, and are authenticated in other ways.
const UNSAFE_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);
app.use('/api', (req, res, next) => {
  const origin = req.get('origin');
  if (UNSAFE_METHODS.has(req.method) && origin && !isAllowedOrigin(origin)) {
    return res.status(403).json({ ok: false, error: 'Request not allowed.' });
  }
  next();
});

app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());

// Admin-uploaded photos. No directory listings, no dotfiles; filenames are
// random (see routes/uploads.js), so they can be cached for a long time.
app.use(
  '/uploads',
  express.static(path.join(__dirname, '../uploads'), { index: false, dotfiles: 'deny', maxAge: '30d', immutable: true })
);

// Basic security headers for API and upload responses (the HTML pages get
// theirs from Nginx, see deploy/nginx-security-headers.conf).
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-site');
  next();
});

// --- Rate limits ----------------------------------------------------------
const FIFTEEN_MINUTES = 15 * 60 * 1000;
const limiter = (options) => rateLimit({ windowMs: FIFTEEN_MINUTES, standardHeaders: true, legacyHeaders: false, ...options });

// Everything under /api: generous for real use (the booking page polls
// availability once a minute; a busy dashboard session makes a few hundred
// calls), but it caps anyone hammering the API.
const apiLimiter = limiter({ limit: 600, message: { ok: false, error: 'Too many requests. Please try again shortly.' } });

// Public form endpoints get a tighter limit: they're the only unauthenticated
// surface that writes to the database.
const formLimiter = limiter({ limit: 10, message: { ok: false, error: 'Too many requests. Please call us instead if this is urgent.' } });

const loginLimiter = limiter({ limit: 20 });

// The Livora sync key: only failed attempts count, so the clinic's
// every-minute polling never trips it, but guessing the key is capped.
const livoraKeyLimiter = limiter({ limit: 20, skipSuccessfulRequests: true });

app.get('/api/health', (req, res) => res.json({ ok: true, service: 'livora-server' }));

app.use('/api', apiLimiter);
app.use('/api/bookings', (req, res, next) => (req.method === 'POST' ? formLimiter(req, res, next) : next()));
app.use('/api/contact', (req, res, next) => (req.method === 'POST' ? formLimiter(req, res, next) : next()));
app.use('/api/admin/login', loginLimiter);
app.use('/api/integrations/livora', livoraKeyLimiter);

// --- Routes ---------------------------------------------------------------
app.use('/api/bookings', bookingsRouter);
app.use('/api/contact', contactRouter);
app.use('/api/admin', adminRouter);
app.use('/api/settings', settingsRouter);
app.use('/api/team', teamRouter);
app.use('/api/admin/team', teamAdminRouter);
app.use('/api/testimonials', testimonialsRouter);
app.use('/api/admin/testimonials', testimonialsAdminRouter);
app.use('/api/prices', pricesRouter);
app.use('/api/admin/prices', pricesAdminRouter);
app.use('/api/accreditations', accreditationsRouter);
app.use('/api/admin/accreditations', accreditationsAdminRouter);
app.use('/api/admin/uploads', uploadsRouter);
// The clinic's Livora system collects bookings here (private key; off unless LIVORA_SYNC_KEY is set).
app.use('/api/integrations/livora', livoraRouter);

// 404 for unknown API routes
app.use('/api', (req, res) => res.status(404).json({ ok: false, error: 'Not found' }));

// Centralised error handler — never leak error messages or stack traces to
// the client. Body-parser's own errors carry a 4xx status, but their
// messages describe the parser internals, so they get our wording too.
const BODY_ERRORS = {
  'entity.parse.failed': [400, 'We could not read that request. Please try again.'],
  'entity.too.large': [413, 'That request was too large to send.'],
};

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);

  const bodyError = BODY_ERRORS[err.type];
  if (bodyError) {
    const [status, error] = bodyError;
    return res.status(status).json({ ok: false, error });
  }

  console.error(`[unhandled] ${req.method} ${req.originalUrl}`, err);
  res.status(500).json({ ok: false, error: 'Something went wrong on our end.' });
});

// In production this binds to 127.0.0.1 only (see lib/config.js).
app.listen(config.port, config.host, () => {
  console.log(`Livora API listening on http://${config.host ?? 'localhost'}:${config.port}`);
});

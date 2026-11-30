import jwt from 'jsonwebtoken';
import { prisma } from './prisma.js';
import { config } from './config.js';

// Admin sessions: a signed JWT in an httpOnly cookie, issued only after the
// password and two-factor steps (see routes/admin.js).

const SECRET = config.jwtSecret;
// Pin the algorithm so a token can't choose a weaker one for itself.
const SIGN_OPTIONS = { algorithm: 'HS256' };
const VERIFY_OPTIONS = { algorithms: ['HS256'] };

const COOKIE_NAME = 'livora_admin';
const SESSION_HOURS = 12;

// Short-lived cookie that carries a sign-in between the password step and
// the two-factor step. Scoped to the login endpoints and useless on its own:
// requireAdmin only accepts full session tokens (mfa: true).
const CHALLENGE_COOKIE = 'livora_admin_2fa';
const CHALLENGE_PATH = '/api/admin/login';
const CHALLENGE_MINUTES = 10;

const cookieBase = () => ({
  httpOnly: true,
  sameSite: 'lax',
  secure: config.isProduction,
});

// `sv` is the account's sessionVersion when the session was issued. Raising
// it in the database (password change, 2FA reset) ends every session the
// account already has; see requireAdmin.
export function signAdminToken(admin) {
  return jwt.sign({ sub: admin.id, email: admin.email, mfa: true, sv: admin.sessionVersion ?? 0 }, SECRET, {
    ...SIGN_OPTIONS,
    expiresIn: `${SESSION_HOURS}h`,
  });
}

export function setAuthCookie(res, token) {
  res.cookie(COOKIE_NAME, token, { ...cookieBase(), maxAge: SESSION_HOURS * 60 * 60 * 1000 });
}

export function clearAuthCookie(res) {
  res.clearCookie(COOKIE_NAME, cookieBase());
}

export function setChallengeCookie(res, payload) {
  const token = jwt.sign({ ...payload, purpose: 'login-2fa' }, SECRET, { ...SIGN_OPTIONS, expiresIn: `${CHALLENGE_MINUTES}m` });
  res.cookie(CHALLENGE_COOKIE, token, { ...cookieBase(), sameSite: 'strict', path: CHALLENGE_PATH, maxAge: CHALLENGE_MINUTES * 60 * 1000 });
}

export function readChallenge(req) {
  const token = req.cookies?.[CHALLENGE_COOKIE];
  if (!token) return null;
  try {
    const payload = jwt.verify(token, SECRET, VERIFY_OPTIONS);
    return payload.purpose === 'login-2fa' ? payload : null;
  } catch {
    return null;
  }
}

export function clearChallengeCookie(res) {
  res.clearCookie(CHALLENGE_COOKIE, { ...cookieBase(), sameSite: 'strict', path: CHALLENGE_PATH });
}

const expired = (res) => res.status(401).json({ ok: false, error: 'Session expired, please sign in again' });

/**
 * Express middleware protecting the dashboard API. Besides checking the
 * token's signature and expiry, it looks the account up on every request, so
 * a deleted account, or one whose password was changed or two-factor reset,
 * loses access straight away instead of when its token expires.
 */
export async function requireAdmin(req, res, next) {
  // The clinic's Livora program, which proved it holds LIVORA_SYNC_KEY (routes/livora.js), manages the
  // site's content through /api/integrations/livora/manage. Only content routes are mounted there.
  if (req.viaLivora === true) return next();

  const token = req.cookies?.[COOKIE_NAME];
  if (!token) return res.status(401).json({ ok: false, error: 'Not signed in' });

  let payload;
  try {
    payload = jwt.verify(token, SECRET, VERIFY_OPTIONS);
  } catch {
    return expired(res);
  }
  // Sessions from before two-factor existed (no mfa claim) are refused.
  if (payload.mfa !== true) return expired(res);

  const admin = await prisma.adminUser.findUnique({
    where: { id: payload.sub },
    select: { id: true, sessionVersion: true },
  });
  if (!admin || admin.sessionVersion !== (payload.sv ?? 0)) return expired(res);

  req.admin = payload;
  next();
}

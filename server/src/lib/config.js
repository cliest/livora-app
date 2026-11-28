// Security-relevant settings from server/.env, checked once at startup.
//
// In production the server refuses to start without a real JWT_SECRET: the
// old fallback was a value written in this public repository, so anyone
// could have forged an admin session with it. In development a fixed
// fallback keeps local setup simple.
const isProduction = process.env.NODE_ENV === 'production';

// The development fallback is kept identical to the old one so local 2FA
// setups (encrypted with a key derived from it, see lib/totp.js) still work.
const DEV_SECRET = 'dev-only-secret-change-in-.env';
const PLACEHOLDERS = new Set(['', 'CHANGE_ME', DEV_SECRET]);

const GENERATE_HINT = `Generate one with: node -e "console.log(require('crypto').randomBytes(48).toString('base64'))"`;

// Missing or placeholder: refuse to start. Merely short: start, but warn, so
// a deploy never takes the site down over a secret that does work.
function requireSecret(name, { minLength = 32 } = {}) {
  const value = process.env[name] ?? '';
  if (!isProduction) return value || DEV_SECRET;
  if (PLACEHOLDERS.has(value)) {
    console.error(`[config] ${name} is missing or still a placeholder. ${GENERATE_HINT}`);
    process.exit(1);
  }
  if (value.length < minLength) {
    console.warn(`[config] ${name} is shorter than ${minLength} characters; replace it with a longer one. ${GENERATE_HINT}`);
  }
  return value;
}

export const config = {
  isProduction,
  jwtSecret: requireSecret('JWT_SECRET'),
  // Optional: a separate key for 2FA secrets at rest (see lib/totp.js).
  totpKey: process.env.TOTP_ENCRYPTION_KEY || null,
  // Origins allowed to make cross-site requests with cookies, and to send
  // state-changing requests at all (see the origin check in src/index.js).
  // The site answers on both the bare domain and www, so both are allowed.
  allowedOrigins: allowedOrigins(process.env.CLIENT_ORIGIN || 'http://localhost:5173'),
  // In production the API only listens on localhost: Nginx is the only way
  // in, so its password gate on /api/admin can't be bypassed on port 4000.
  host: process.env.HOST || (isProduction ? '127.0.0.1' : undefined),
  port: Number(process.env.PORT) || 4000,
};

function allowedOrigins(list) {
  const origins = new Set();
  for (const raw of list.split(',').map((o) => o.trim()).filter(Boolean)) {
    origins.add(raw);
    try {
      const url = new URL(raw);
      const other = url.hostname.startsWith('www.') ? url.hostname.slice(4) : `www.${url.hostname}`;
      origins.add(`${url.protocol}//${other}${url.port ? `:${url.port}` : ''}`);
    } catch {
      // Not a URL: kept as given.
    }
  }
  return origins;
}

// The Livora sync key is a shared secret checked on every request from the
// clinic computer; a short one could be guessed. Warn rather than refuse:
// the endpoint is also rate-limited on failed attempts.
const livoraKey = process.env.LIVORA_SYNC_KEY || '';
if (livoraKey && livoraKey.length < 32) {
  console.warn('[config] LIVORA_SYNC_KEY is shorter than 32 characters; generate a longer one in Livora.');
}

// Emergency recovery for a forgotten dashboard password, when no other admin
// can reset it from the Users page. Run on the VPS as the livora user, from
// server/:
//
//   node scripts/reset-password.js                      lists the admin accounts
//   node scripts/reset-password.js someone@example.com  sets a new password
//
// The new password is typed at a hidden prompt (twice), so it never appears on
// screen or in the shell history. Only that admin account changes: its
// password, any lockout is cleared, and its other sessions are signed out.
// Two-step sign-in is left as it is; see scripts/reset-2fa.js for a lost phone.
import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { prisma } from '../src/lib/prisma.js';

// Same rules as the dashboard (src/routes/admin.js).
const MIN_LENGTH = 10;
const MAX_LENGTH = 72;

// Reads a line from the terminal without echoing it.
function askHidden(question) {
  return new Promise((resolve, reject) => {
    const { stdin, stdout } = process;
    if (!stdin.isTTY) {
      reject(new Error('Run this in an interactive terminal, so the password can be typed in.'));
      return;
    }
    stdout.write(question);
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding('utf8');
    let value = '';
    const finish = () => {
      stdin.off('data', onData);
      stdin.setRawMode(false);
      stdin.pause();
      stdout.write('\n');
    };
    const onData = (chunk) => {
      for (const ch of chunk) {
        if (ch === '\r' || ch === '\n') {
          finish();
          resolve(value);
          return;
        }
        if (ch === '\u0003') {
          // Ctrl+C
          finish();
          reject(new Error('Cancelled, nothing changed.'));
          return;
        }
        if (ch === '\u007f' || ch === '\b') value = value.slice(0, -1);
        else if (ch >= ' ') value += ch;
      }
    };
    stdin.on('data', onData);
  });
}

// No email given: show who can sign in, to find the right address.
async function listAccounts() {
  const users = await prisma.adminUser.findMany({
    orderBy: { email: 'asc' },
    select: { email: true, name: true, totpEnabledAt: true, lockedUntil: true, lastLoginAt: true },
  });
  if (users.length === 0) {
    console.log('There are no admin accounts yet.');
    return;
  }
  console.log('Admin accounts:');
  for (const u of users) {
    const notes = [
      u.totpEnabledAt ? 'two-step on' : 'two-step not set up',
      u.lockedUntil && u.lockedUntil > new Date() ? 'LOCKED' : null,
      u.lastLoginAt ? `last sign-in ${u.lastLoginAt.toISOString().slice(0, 10)}` : 'never signed in',
    ].filter(Boolean);
    console.log(`  ${u.email}  (${u.name || 'no name'}; ${notes.join(', ')})`);
  }
  console.log('\nTo set a new password: node scripts/reset-password.js <email>');
}

async function resetPassword(email) {
  const user = await prisma.adminUser.findUnique({ where: { email }, select: { id: true } });
  if (!user) {
    console.error(`No admin account with the email ${email}. Run without an email to list them.`);
    process.exitCode = 1;
    return;
  }

  const password = await askHidden(`New password for ${email} (${MIN_LENGTH}-${MAX_LENGTH} characters): `);
  if (password.length < MIN_LENGTH || password.length > MAX_LENGTH) {
    console.error(`The password must be ${MIN_LENGTH}-${MAX_LENGTH} characters. Nothing changed.`);
    process.exitCode = 1;
    return;
  }
  const again = await askHidden('Type it again: ');
  if (again !== password) {
    console.error('The two passwords did not match. Nothing changed.');
    process.exitCode = 1;
    return;
  }

  await prisma.adminUser.update({
    where: { id: user.id },
    data: {
      passwordHash: await bcrypt.hash(password, 12),
      failedLoginCount: 0,
      lockedUntil: null,
      // Signs out every existing session of this account.
      sessionVersion: { increment: 1 },
    },
  });
  console.log(`Password changed for ${email}. Sign in with it now; two-step sign-in is unchanged.`);
}

const email = process.argv[2]?.trim().toLowerCase();
try {
  if (email) await resetPassword(email);
  else await listAccounts();
} catch (err) {
  console.error(err.message || err);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}

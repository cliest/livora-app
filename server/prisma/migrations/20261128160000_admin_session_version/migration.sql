-- Lets a password change or 2FA reset end every existing session of that
-- admin account (see src/lib/auth.js).
ALTER TABLE "admin_users" ADD COLUMN "sessionVersion" INTEGER NOT NULL DEFAULT 0;

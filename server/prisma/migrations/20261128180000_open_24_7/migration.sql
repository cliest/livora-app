-- Livora is open 24 hours, 7 days a week (client instruction, 28 November 2026):
-- every day 00:00-24:00, so the site says "Open 24 hours, 7 days a week" and
-- the booking form offers all 24 one-hour slots. Staff can still change the
-- hours afterwards in the dashboard (Site settings).
ALTER TABLE "site_settings" ALTER COLUMN "openingHours" SET DEFAULT '[{"open":0,"close":24},{"open":0,"close":24},{"open":0,"close":24},{"open":0,"close":24},{"open":0,"close":24},{"open":0,"close":24},{"open":0,"close":24}]';

UPDATE "site_settings"
SET "openingHours" = '[{"open":0,"close":24},{"open":0,"close":24},{"open":0,"close":24},{"open":0,"close":24},{"open":0,"close":24},{"open":0,"close":24},{"open":0,"close":24}]';

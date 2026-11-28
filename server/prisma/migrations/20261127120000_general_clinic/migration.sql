-- Livora becomes a general clinic (medical + dental): new booking services,
-- new price-list icons, and editable weekly opening hours, defaulting to
-- Mon-Fri 08:00-17:00 and Sat 08:00-13:00 (Sunday closed). Several enum values
-- in one migration needs PostgreSQL 12+ (the VPS runs 14).

ALTER TYPE "PriceCategoryIcon" ADD VALUE 'STETHOSCOPE';
ALTER TYPE "PriceCategoryIcon" ADD VALUE 'LAB';
ALTER TYPE "PriceCategoryIcon" ADD VALUE 'HEART';
ALTER TYPE "PriceCategoryIcon" ADD VALUE 'PILL';

ALTER TYPE "ServiceType" ADD VALUE 'GENERAL_CONSULTATION';
ALTER TYPE "ServiceType" ADD VALUE 'FOLLOW_UP';
ALTER TYPE "ServiceType" ADD VALUE 'NURSING_CARE';
ALTER TYPE "ServiceType" ADD VALUE 'LAB_TEST';
ALTER TYPE "ServiceType" ADD VALUE 'MATERNAL_CARE';
ALTER TYPE "ServiceType" ADD VALUE 'CHILD_HEALTH';
ALTER TYPE "ServiceType" ADD VALUE 'CHRONIC_CARE';
ALTER TYPE "ServiceType" ADD VALUE 'HEALTH_SCREENING';
ALTER TYPE "ServiceType" ADD VALUE 'MEDICAL_EXAM';
ALTER TYPE "ServiceType" ADD VALUE 'MEDICAL_REPORT';
ALTER TYPE "ServiceType" ADD VALUE 'SPECIALIST';

ALTER TABLE "site_settings" ADD COLUMN     "openingHours" JSONB NOT NULL DEFAULT '[null,{"open":8,"close":17},{"open":8,"close":17},{"open":8,"close":17},{"open":8,"close":17},{"open":8,"close":17},{"open":8,"close":13}]';

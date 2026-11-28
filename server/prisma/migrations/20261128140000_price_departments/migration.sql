-- Split the price list into medical and dental. Every existing category is
-- dental (the list predates the general clinic), so DENTAL is the default.
CREATE TYPE "PriceDepartment" AS ENUM ('MEDICAL', 'DENTAL');

ALTER TABLE "price_categories" ADD COLUMN "department" "PriceDepartment" NOT NULL DEFAULT 'DENTAL';

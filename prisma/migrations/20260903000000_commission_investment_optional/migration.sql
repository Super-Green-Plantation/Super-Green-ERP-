-- Month-end commission rows are aggregated per FA / upline / chairman and
-- are not tied to a single investment (MPs-only FAs have none).
ALTER TABLE "Commission" ALTER COLUMN "investmentId" DROP NOT NULL;

-- Older migration histories created Commission without its accounting period.
-- Ensure these columns exist here as well so this migration is self-contained.
ALTER TABLE "Commission" ADD COLUMN IF NOT EXISTS "year" INTEGER;
ALTER TABLE "Commission" ADD COLUMN IF NOT EXISTS "month" INTEGER;

UPDATE "Commission"
SET "year" = EXTRACT(YEAR FROM "createdAt")::INTEGER
WHERE "year" IS NULL;

UPDATE "Commission"
SET "month" = EXTRACT(MONTH FROM "createdAt")::INTEGER
WHERE "month" IS NULL;

ALTER TABLE "Commission" ALTER COLUMN "year" SET NOT NULL;
ALTER TABLE "Commission" ALTER COLUMN "month" SET NOT NULL;

CREATE INDEX IF NOT EXISTS "Commission_year_month_branchId_type_idx"
  ON "Commission" ("year", "month", "branchId", "type");

CREATE TABLE IF NOT EXISTS "CommissionSettings" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "lowRate" DECIMAL(6,5) NOT NULL DEFAULT 0.07000,
    "highRate" DECIMAL(6,5) NOT NULL DEFAULT 0.10000,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "CommissionSettings_pkey" PRIMARY KEY ("id")
);
INSERT INTO "CommissionSettings" ("id", "lowRate", "highRate", "updatedAt")
VALUES (1, 0.07000, 0.10000, CURRENT_TIMESTAMP)
ON CONFLICT ("id") DO NOTHING;

-- CreateEnum
CREATE TYPE "PatientFinalScreeningLabel" AS ENUM ('CANCER', 'NON_CANCER', 'REFER');

-- AlterTable
ALTER TABLE "Patient" ADD COLUMN "finalScreeningLabel" "PatientFinalScreeningLabel",
ADD COLUMN "finalConfidence" DOUBLE PRECISION,
ADD COLUMN "summaryExplanation" TEXT,
ADD COLUMN "screeningStatsJson" JSONB;

CREATE INDEX "Patient_finalScreeningLabel_idx" ON "Patient"("finalScreeningLabel");

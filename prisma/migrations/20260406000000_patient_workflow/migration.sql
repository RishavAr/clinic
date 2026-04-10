-- CreateEnum
CREATE TYPE "ScanImagePredictionStatus" AS ENUM ('UPLOADED', 'QUEUED', 'PROCESSING', 'COMPLETED', 'FAILED');

-- CreateTable
CREATE TABLE "Patient" (
    "id" TEXT NOT NULL,
    "patientId" TEXT NOT NULL,
    "displayName" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Patient_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ScanCase" (
    "id" TEXT NOT NULL,
    "patientId" TEXT NOT NULL,
    "sourceType" "SourceType" NOT NULL DEFAULT 'MANUAL_UPLOAD',
    "status" "CaseStatus" NOT NULL DEFAULT 'UPLOADED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ScanCase_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ScanImage" (
    "id" TEXT NOT NULL,
    "scanCaseId" TEXT NOT NULL,
    "patientId" TEXT NOT NULL,
    "originalBlobUrl" TEXT NOT NULL,
    "blobKey" TEXT,
    "originalMimeType" TEXT NOT NULL,
    "normalizedMimeType" TEXT NOT NULL DEFAULT 'image/jpeg',
    "normalizedWidth" INTEGER,
    "normalizedHeight" INTEGER,
    "uploadedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "predictionStatus" "ScanImagePredictionStatus" NOT NULL DEFAULT 'UPLOADED',

    CONSTRAINT "ScanImage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PredictionResult" (
    "id" TEXT NOT NULL,
    "scanImageId" TEXT NOT NULL,
    "predictionLabel" TEXT NOT NULL,
    "confidence" DOUBLE PRECISION NOT NULL,
    "rawScore" DOUBLE PRECISION,
    "threshold" DOUBLE PRECISION,
    "explanation" TEXT,
    "recommendation" TEXT,
    "modelVersion" TEXT,
    "rawResponseJson" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PredictionResult_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Patient_patientId_key" ON "Patient"("patientId");

-- CreateIndex
CREATE INDEX "Patient_patientId_idx" ON "Patient"("patientId");

-- CreateIndex
CREATE INDEX "Patient_createdAt_idx" ON "Patient"("createdAt");

-- CreateIndex
CREATE INDEX "ScanCase_patientId_idx" ON "ScanCase"("patientId");

-- CreateIndex
CREATE INDEX "ScanCase_createdAt_idx" ON "ScanCase"("createdAt");

-- CreateIndex
CREATE INDEX "ScanImage_scanCaseId_idx" ON "ScanImage"("scanCaseId");

-- CreateIndex
CREATE INDEX "ScanImage_patientId_idx" ON "ScanImage"("patientId");

-- CreateIndex
CREATE INDEX "ScanImage_uploadedAt_idx" ON "ScanImage"("uploadedAt");

-- CreateIndex
CREATE INDEX "ScanImage_predictionStatus_idx" ON "ScanImage"("predictionStatus");

-- CreateIndex
CREATE INDEX "PredictionResult_scanImageId_idx" ON "PredictionResult"("scanImageId");

-- AddForeignKey
ALTER TABLE "ScanCase" ADD CONSTRAINT "ScanCase_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "Patient"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ScanImage" ADD CONSTRAINT "ScanImage_scanCaseId_fkey" FOREIGN KEY ("scanCaseId") REFERENCES "ScanCase"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ScanImage" ADD CONSTRAINT "ScanImage_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "Patient"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PredictionResult" ADD CONSTRAINT "PredictionResult_scanImageId_fkey" FOREIGN KEY ("scanImageId") REFERENCES "ScanImage"("id") ON DELETE CASCADE ON UPDATE CASCADE;

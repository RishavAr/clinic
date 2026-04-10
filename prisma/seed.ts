import { PrismaClient, CaseStatus, SourceType } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.DEMO_ADMIN_EMAIL;
  const password = process.env.DEMO_ADMIN_PASSWORD;
  if (!email || !password) {
    throw new Error("DEMO_ADMIN_EMAIL and DEMO_ADMIN_PASSWORD must be set for seeding");
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await prisma.user.upsert({
    where: { email: email.toLowerCase() },
    update: { passwordHash },
    create: {
      email: email.toLowerCase(),
      passwordHash,
      role: "CLINIC_ADMIN",
    },
  });

  const existing = await prisma.case.count();
  if (existing > 0) {
    console.log("Seed skipped: cases already exist");
    return;
  }

  const caseA = await prisma.case.create({
    data: {
      patientRef: "DEMO-REF-001",
      notes: "Seeded wand capture",
      sourceType: SourceType.WAND_UPLOAD,
      status: CaseStatus.COMPLETED,
      images: {
        create: {
          originalBlobUrl: "https://placehold.co/600x400/png?text=Demo+Oral+Image",
          originalMimeType: "image/png",
          normalizedWidth: 600,
          normalizedHeight: 400,
          normalizedMimeType: "image/jpeg",
        },
      },
    },
  });

  await prisma.inferenceResult.create({
    data: {
      caseId: caseA.id,
      predictionLabel: "normal",
      confidence: 0.88,
      explanation: "Seeded mock result for dashboard demo.",
      modelVersion: "mock-1.0.0",
      rawResponseJson: {
        predictionLabel: "normal",
        confidence: 0.88,
        explanation: "Seeded mock result for dashboard demo.",
        modelVersion: "mock-1.0.0",
        qualityScore: 0.9,
        findings: ["Seeded finding"],
      },
    },
  });

  await prisma.case.create({
    data: {
      patientRef: "DEMO-REF-002",
      sourceType: SourceType.MANUAL_UPLOAD,
      status: CaseStatus.UPLOADED,
      images: {
        create: {
          originalBlobUrl: "https://placehold.co/600x400/jpeg?text=Pending",
          originalMimeType: "image/jpeg",
        },
      },
    },
  });

  await prisma.auditLog.create({
    data: {
      actorEmail: user.email,
      action: "seed.complete",
      metadataJson: { cases: 2 },
    },
  });

  console.log("Seed complete: demo admin + 2 cases");
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });

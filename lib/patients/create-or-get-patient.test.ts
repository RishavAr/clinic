import { describe, it, expect, vi, beforeEach } from "vitest";
import { SourceType } from "@prisma/client";

vi.mock("@/lib/prisma", () => ({
  prisma: {
    patient: {
      findUnique: vi.fn(),
      create: vi.fn(),
      findUniqueOrThrow: vi.fn(),
    },
    scanCase: {
      create: vi.fn(),
    },
  },
}));

import { prisma } from "@/lib/prisma";
import { createOrGetPatientByClinicId } from "@/lib/patients/create-or-get-patient";

const baseArgs = {
  patientId: "CLINIC-1",
  displayName: null as string | null,
  notes: null as string | null,
  sourceType: SourceType.MANUAL_UPLOAD,
};

describe("createOrGetPatientByClinicId", () => {
  beforeEach(() => {
    vi.mocked(prisma.patient.findUnique).mockReset();
    vi.mocked(prisma.patient.create).mockReset();
    vi.mocked(prisma.scanCase.create).mockReset();
    vi.mocked(prisma.patient.findUniqueOrThrow).mockReset();
  });

  it("returns existing patient when clinic id matches", async () => {
    vi.mocked(prisma.patient.findUnique).mockResolvedValue({
      id: "rec-1",
      patientId: "CLINIC-1",
      scanCases: [{ id: "sc-1" }],
    } as never);

    const r = await createOrGetPatientByClinicId(baseArgs);

    expect(r.existing).toBe(true);
    expect(r.patient.id).toBe("rec-1");
    expect(prisma.patient.create).not.toHaveBeenCalled();
  });

  it("creates a scan case when existing patient has none", async () => {
    vi.mocked(prisma.patient.findUnique).mockResolvedValue({
      id: "rec-1",
      patientId: "CLINIC-1",
      scanCases: [],
    } as never);
    vi.mocked(prisma.scanCase.create).mockResolvedValue({ id: "sc-new" } as never);
    vi.mocked(prisma.patient.findUniqueOrThrow).mockResolvedValue({
      id: "rec-1",
      patientId: "CLINIC-1",
      scanCases: [{ id: "sc-new" }],
    } as never);

    const r = await createOrGetPatientByClinicId(baseArgs);

    expect(r.existing).toBe(true);
    expect(prisma.scanCase.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ patientId: "rec-1" }),
      }),
    );
    expect(r.patient.scanCases).toHaveLength(1);
  });

  it("creates a new patient when none exists", async () => {
    vi.mocked(prisma.patient.findUnique).mockResolvedValue(null);
    vi.mocked(prisma.patient.create).mockResolvedValue({
      id: "rec-new",
      patientId: "CLINIC-1",
      scanCases: [{ id: "sc-1" }],
    } as never);

    const r = await createOrGetPatientByClinicId(baseArgs);

    expect(r.existing).toBe(false);
    expect(prisma.patient.create).toHaveBeenCalled();
    expect(r.patient.id).toBe("rec-new");
  });
});

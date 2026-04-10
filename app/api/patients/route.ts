import { NextRequest } from "next/server";
import { SourceType } from "@prisma/client";
import { requireApiAuth } from "@/lib/require-auth";
import { jsonError, jsonOk } from "@/lib/api-response";
import { createPatientBodySchema, listPatientsQuerySchema } from "@/lib/schemas/patient-api";
import { listPatientsData } from "@/lib/data/patients";
import { writeAuditLog } from "@/lib/audit";
import { createOrGetPatientByClinicId } from "@/lib/patients/create-or-get-patient";
import { logError, logInfo } from "@/lib/logger";

export async function GET(req: NextRequest) {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  const sp = req.nextUrl.searchParams;
  const ps = sp.get("predictionStatus");
  const fs = sp.get("finalScreeningLabel");
  const sortRaw = sp.get("sort");
  const q = listPatientsQuerySchema.safeParse({
    q: sp.get("q") ?? undefined,
    predictionStatus: !ps || ps === "all" ? undefined : ps,
    finalScreeningLabel: !fs || fs === "all" ? undefined : fs,
    sort: sortRaw === "oldest" || sortRaw === "recent" ? sortRaw : undefined,
    createdAfter: sp.get("createdAfter") ?? undefined,
    createdBefore: sp.get("createdBefore") ?? undefined,
  });
  if (!q.success) {
    return jsonError("Invalid query", 400);
  }

  const createdAfter =
    q.data.createdAfter && !Number.isNaN(Date.parse(q.data.createdAfter))
      ? new Date(q.data.createdAfter)
      : undefined;
  const createdBefore =
    q.data.createdBefore && !Number.isNaN(Date.parse(q.data.createdBefore))
      ? new Date(q.data.createdBefore)
      : undefined;

  const patients = await listPatientsData({
    q: q.data.q,
    predictionStatus: q.data.predictionStatus,
    finalScreeningLabel: q.data.finalScreeningLabel,
    sort: q.data.sort,
    createdAfter,
    createdBefore,
  });

  return jsonOk({ patients });
}

export async function POST(req: NextRequest) {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return jsonError("Invalid JSON", 400);
  }

  const parsed = createPatientBodySchema.safeParse(raw);
  if (!parsed.success) {
    return jsonError("Invalid patient payload", 400);
  }

  const { patientId, displayName, notes, sourceType } = parsed.data;

  try {
    const { patient, existing } = await createOrGetPatientByClinicId({
      patientId,
      displayName: displayName || null,
      notes: notes || null,
      sourceType: sourceType ?? SourceType.MANUAL_UPLOAD,
    });

    if (existing) {
      logInfo("patient_post_reused_existing", {
        patientRecordId: patient.id,
        patientId: patient.patientId,
        actorEmail: auth.session.email,
      });
    } else {
      await writeAuditLog({
        actorEmail: auth.session.email,
        action: "patient.create",
        metadata: { patientRecordId: patient.id, patientId: patient.patientId },
      });
      logInfo("patient_post_created", {
        patientRecordId: patient.id,
        patientId: patient.patientId,
        actorEmail: auth.session.email,
      });
    }

    return jsonOk({ patient, existing }, existing ? 200 : 201);
  } catch (e) {
    logError("patient_post_failed", {
      patientId,
      message: e instanceof Error ? e.message : "unknown",
      actorEmail: auth.session.email,
    });
    return jsonError("Could not create or load patient workspace. Try again.", 500);
  }
}

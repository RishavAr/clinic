import { handleUpload } from "@vercel/blob/client";
import { NextRequest, NextResponse } from "next/server";
import { getServerEnv } from "@/lib/env";
import { requireApiAuth } from "@/lib/require-auth";
import { MAX_UPLOAD_BYTES } from "@/lib/constants";
import { ALLOWED_IMAGE_MIME_TYPES } from "@/lib/constants";
import { logError } from "@/lib/logger";

export async function POST(request: NextRequest) {
  const auth = await requireApiAuth();
  if (!auth.ok) return auth.response;

  const env = getServerEnv();
  const body = (await request.json()) as Parameters<typeof handleUpload>[0]["body"];

  try {
    const result = await handleUpload({
      request,
      body,
      token: env.BLOB_READ_WRITE_TOKEN,
      onBeforeGenerateToken: async () => {
        return {
          allowedContentTypes: [...ALLOWED_IMAGE_MIME_TYPES],
          maximumSizeInBytes: MAX_UPLOAD_BYTES,
          addRandomSuffix: true,
        };
      },
    });
    return NextResponse.json(result);
  } catch (e) {
    logError("blob_upload_token_failed", {
      message: e instanceof Error ? e.message : "unknown",
      name: e instanceof Error ? e.name : "unknown",
    });
    return NextResponse.json(
      { error: "Upload authorization failed. Check Blob token and sign-in, then retry." },
      { status: 400 },
    );
  }
}

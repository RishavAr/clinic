const SECRET_KEYS = [
  "password",
  "token",
  "secret",
  "authorization",
  "apikey",
  "api_key",
  "inference_api_key",
  "blob_read_write",
];

export function redactForLog(value: unknown): unknown {
  if (value === null || value === undefined) return value;
  if (typeof value === "string") {
    if (value.length > 64) return `[redacted string len=${value.length}]`;
    return value;
  }
  if (typeof value !== "object") return value;
  if (Array.isArray(value)) return value.map(redactForLog);
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    const lower = k.toLowerCase();
    if (SECRET_KEYS.some((s) => lower.includes(s))) {
      out[k] = "[redacted]";
    } else {
      out[k] = redactForLog(v);
    }
  }
  return out;
}

export function logInfo(message: string, meta?: Record<string, unknown>) {
  if (meta) {
    console.info(message, redactForLog(meta));
  } else {
    console.info(message);
  }
}

export function logError(message: string, meta?: Record<string, unknown>) {
  if (meta) {
    console.error(message, redactForLog(meta));
  } else {
    console.error(message);
  }
}

import { createHash } from "node:crypto";
import { normalizeText } from "../matching/text-similarity.js";

interface FingerprintInput {
  type: string;
  category: string;
  title: string;
  location?: string | null;
  occurredAt?: string | Date | null;
}

export function reportFingerprint(input: FingerprintInput) {
  const occurredAt = input.occurredAt instanceof Date ? input.occurredAt.toISOString() : input.occurredAt;
  const occurredMinute = occurredAt?.slice(0, 16) ?? "unknown-time";
  const identity = [
    input.type,
    input.category,
    normalizeText(input.title),
    normalizeText(input.location ?? ""),
    occurredMinute,
  ].join("|");
  return createHash("sha256").update(identity).digest("hex");
}

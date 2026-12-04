import { z } from "zod";
import { mediaSummary } from "./media";
import { quantity, text } from "./primitives";

const file = z.object({
  sha256: text.regex(/^[0-9a-f]{64}$/u),
  bytes: quantity,
  records: quantity,
});

export const manifest = z.looseObject({
  format: z.literal("atlas-content/1"),
  createdAt: z.iso.datetime({ offset: true }),
  files: z.record(text, file),
  counts: z.record(text, quantity),
  assets: mediaSummary,
});

export type FileEntry = z.infer<typeof file>;

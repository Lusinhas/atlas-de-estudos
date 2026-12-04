import { contentSchema } from "@atlas/core";
import { z } from "zod";

export const text = z.string().trim().min(1).max(500);
export const optional = z.string().max(2048).nullable().default(null);
export const id = z.uuid();
export const link = z.httpUrl().nullable().default(null);
export const count = z.int().nonnegative().default(0);
export const year = z.int().min(1990).max(2100);
export const slug = z
  .string()
  .regex(/^[a-z0-9]+(?:-+[a-z0-9]+)*$/)
  .max(250);
export const common = { sourceKey: optional };
export const cover = { coverAssetId: id.nullable().default(null) };
export const metadata = z.record(z.string(), z.unknown()).default({});

export const transcriptionMetadata = z
  .object({
    transcription: z
      .object({ status: z.enum(["pending", "verified"]) })
      .catchall(z.unknown())
      .optional(),
  })
  .catchall(z.unknown())
  .default({});

export const choice = z.object({
  letter: z.string().trim().min(1).max(8),
  content: contentSchema,
  assetId: id.nullable().default(null),
  position: count,
});

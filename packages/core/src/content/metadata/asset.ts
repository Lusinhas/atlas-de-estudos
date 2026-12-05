import { z } from "zod";

const positive = z.int().positive();
export const assetRefSchema = z.object({
  key: z.string().min(1).max(500).optional(),
  assetId: z.uuid().nullish(),
  alt: z.string().min(1).max(500),
  credit: z.string().max(500).optional(),
  caption: z.string().max(1000).optional(),
  width: positive.optional(),
  height: positive.optional(),
});
export type AssetRef = z.infer<typeof assetRefSchema>;

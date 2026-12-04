import { z } from "zod";
import { id, nullableText, number, text } from "../fields";

export const assetDtoSchema = z.object({
  id,
  key: text,
  url: text,
  mime: text,
  bytes: number,
  alt: text,
  width: number.nullable(),
  height: number.nullable(),
  blurhash: nullableText,
  caption: nullableText,
  credit: nullableText,
});

export type AssetDto = z.infer<typeof assetDtoSchema>;

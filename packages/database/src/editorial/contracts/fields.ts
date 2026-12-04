import { z } from "zod";

export const text = z.string();
export const key = text.min(1);
export const nullable = text.nullable();
export const integer = z.int();
export const id = z.uuid();
export const optionalId = id.nullable();
export const identity = { id, slug: key };
export const listing = { title: text, description: text, position: integer };
export const created = { createdAt: z.iso.datetime({ offset: true }) };

export function encoded(schema: z.ZodType) {
  return text.refine((raw) => {
    try {
      return schema.safeParse(JSON.parse(raw)).success;
    } catch {
      return false;
    }
  }, "Conteúdo JSON inválido.");
}

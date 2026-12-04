import { z } from "zod";

export interface Reference {
  field: string;
  table: string;
  target?: string;
  condition?: string;
  path?: string;
  item?: string;
}

export class EditorialInputError extends Error {}

export function define(
  shape: z.ZodRawShape,
  references: readonly Reference[] = [],
  keys: readonly string[] = ["id"],
  valid?: (record: Record<string, unknown>) => boolean,
) {
  const fields = Object.keys(shape).map((property) => ({
    property,
    column: property.replace(/[A-Z]/gu, (char) => `_${char.toLowerCase()}`),
  }));

  const record = z.strictObject(shape);
  const schema = valid ? record.refine(valid, "Vínculo de registro inválido.") : record;

  return { schema, fields, keys, references };
}

export type Definition = ReturnType<typeof define>;

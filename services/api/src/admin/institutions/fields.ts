import { institutionSlugSchema } from "@atlas/core";
import { z } from "zod";
import { hasControl } from "../../runtime";

const label = (maximum: number) =>
  z
    .string()
    .min(1)
    .max(maximum)
    .refine((value) => !hasControl(value))
    .trim()
    .min(1);

export const fields = z.strictObject({
  slug: institutionSlugSchema,
  name: label(250),
  shortName: label(80),
});

export interface Institution {
  id: string;
  slug: string;
  name: string;
  shortName: string;
}

export const projection = "id,slug,name,short_name AS shortName";

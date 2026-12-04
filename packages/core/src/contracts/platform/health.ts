import { z } from "zod";
import { instant, text } from "../fields";

export const healthDtoSchema = z.object({
  status: z.enum(["ok", "degraded"]),
  version: text,
  time: instant,
  services: z.object({
    storage: z.enum(["configured", "unconfigured"]),
    database: z.enum(["up", "down"]),
  }),
});

export const apiErrorDtoSchema = z.object({
  error: z.object({
    message: text,
    requestId: text,
    code: text,
    details: z.unknown().optional(),
  }),
});

export type HealthDto = z.infer<typeof healthDtoSchema>;
export type ApiErrorDto = z.infer<typeof apiErrorDtoSchema>;

import type { z } from "zod";
import type { exam, institution, subject } from "./catalog";
import type { question } from "./questions";

export interface Bank {
  manifest: { createdAt: string };
  institutions: z.infer<typeof institution>[];
  subjects: z.infer<typeof subject>[];
  exams: z.infer<typeof exam>[];
  questions: z.infer<typeof question>[];
}

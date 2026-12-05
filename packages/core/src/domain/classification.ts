import { z } from "zod";

export const areaSchema = z.enum(["linguagens", "humanas", "natureza", "matematica"]);
export const institutionSlugSchema = z
  .string()
  .max(160)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/u);
export const difficultySchema = z.enum(["facil", "medio", "dificil"]);
export const questionKindSchema = z.enum(["objetiva", "discursiva", "redacao"]);
export const questionSortSchema = z.enum([
  "recentes",
  "antigas",
  "dificuldade",
  "relevancia",
]);
export const trainingItemKindSchema = z.enum(["lesson", "question", "essay"]);
export const examKindSchema = z.enum([
  "vestibular",
  "enem",
  "simulado",
  "diagnostico",
  "outro",
]);
export const solutionKindSchema = z.enum(["oficial", "editorial", "externo"]);

export type Area = z.infer<typeof areaSchema>;
export type InstitutionSlug = z.infer<typeof institutionSlugSchema>;
export type Difficulty = z.infer<typeof difficultySchema>;
export type QuestionKind = z.infer<typeof questionKindSchema>;
export type QuestionSort = z.infer<typeof questionSortSchema>;
export type TrainingItemKind = z.infer<typeof trainingItemKindSchema>;
export type ExamKind = z.infer<typeof examKindSchema>;
export type SolutionKind = z.infer<typeof solutionKindSchema>;

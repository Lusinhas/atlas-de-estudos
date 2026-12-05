import { z } from "zod";
import { areaSummaryDtoSchema, catalogDtoSchema } from "../catalog";
import { instant } from "../fields";
import {
  examSummaryDtoSchema,
  lessonSummaryDtoSchema,
  questionListItemDtoSchema,
  trainingTrackSummaryDtoSchema,
} from "../study";
import { essaySummaryDtoSchema } from "../writing";

export const dashboardDtoSchema = z.object({
  generatedAt: instant,
  counts: catalogDtoSchema.shape.totals,
  areas: areaSummaryDtoSchema.array(),
  recentQuestions: questionListItemDtoSchema.array(),
  upcomingExams: examSummaryDtoSchema.array(),
  recentLessons: lessonSummaryDtoSchema.array(),
  recentEssays: essaySummaryDtoSchema.array(),
  trainingTracks: trainingTrackSummaryDtoSchema.array(),
  dailyPlan: z.object({
    questions: questionListItemDtoSchema.array(),
    training: trainingTrackSummaryDtoSchema.nullable(),
    lesson: lessonSummaryDtoSchema.nullable(),
    essay: essaySummaryDtoSchema.nullable(),
  }),
});

export type DashboardDto = z.infer<typeof dashboardDtoSchema>;

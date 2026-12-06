import type { Label } from "~/features/practice/transport";

export interface Exam {
  id: string;
  year: number;
  phase: string;
  booklet: string;
  title: string;
  questionCount?: number;
  institution: Label;
  sourceUrl?: string;
  answerUrl?: string;
  metadata?: { totalOriginal?: number };
}

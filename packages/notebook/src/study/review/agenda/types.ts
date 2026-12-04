export type ReviewSkill = "fracoes" | "porcentagem";
export type ReviewDay = 2 | 7 | 14;

export interface ReviewAttempt {
  choice: string;
  correct: boolean | null;
  answeredAt: string;
}

export interface ReviewStage {
  assignmentId?: string;
  day: ReviewDay;
  dueAt: string;
  questionId: string | null;
  attempt: ReviewAttempt | null;
}

export interface ReviewSchedule {
  skill: ReviewSkill;
  sourceId: string;
  scheduledAt: string;
  stages: ReviewStage[];
}

export interface ReviewTask {
  assignmentId: string;
  skill: ReviewSkill;
  sourceId: string;
  day: ReviewDay;
  dueAt: string;
  questionId: string;
}

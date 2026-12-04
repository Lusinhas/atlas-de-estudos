import { disputedAnswer } from "@atlas/db";

export const publishedActivity = `(
    ((x.question_id IS NULL AND x.kind<>'question') OR EXISTS (
      SELECT 1 FROM student_questions accepted WHERE accepted.id=x.question_id
        AND (accepted.kind<>'objetiva' OR NOT ${disputedAnswer("accepted")})))
    AND ((x.essay_prompt_id IS NULL AND x.kind<>'essay') OR EXISTS (
      SELECT 1 FROM student_essay_prompts accepted WHERE accepted.id=x.essay_prompt_id))
  )`;

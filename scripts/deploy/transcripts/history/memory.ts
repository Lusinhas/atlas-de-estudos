import type { QuestionSolution } from "@atlas/core";
import type { Row } from "../../content/schema";
import { digest } from "../../runtime";

export function retain(
  question: Row,
  row: Row,
  previous: QuestionSolution,
  mayAppend: boolean,
) {
  const metadata = question.metadata as Row;
  const history =
    metadata.solutionHistory === undefined ? [] : metadata.solutionHistory;
  const entry = {
    id: row.id,
    questionId: row.question_id,
    createdAt: row.created_at,
    solution: previous,
  };

  if (!Array.isArray(history)) {
    return false;
  }

  const signature = digest(entry);

  if (history.some((item) => digest(item) === signature)) {
    return true;
  }

  if (!mayAppend) {
    return false;
  }

  question.metadata = { ...metadata, solutionHistory: [...history, entry] };

  return true;
}

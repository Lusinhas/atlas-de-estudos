import type { QuestionDetailDto } from "@atlas/core";
import { readRevision, writeEntry } from "@atlas/notebook";

import { route } from "@/application/data";
import { object } from "@/application/data/notebook";
import { grade, guideFor, scoreOf } from "../grading";
import { included, type Summation } from "../summation";

interface AttemptData {
  question: QuestionDetailDto;
  title: string;
  selected: string;
  answer: string;
  rating: string;
  marked: boolean;
  sum?: Summation;
}

export async function saveAttempt({
  question,
  title,
  selected,
  answer,
  rating,
  marked,
  sum,
}: AttemptData) {
  const codes = sum ? included(selected, sum.codes) : undefined;

  if (codes && !codes.length) {
    throw new Error("Selecione ao menos uma proposição.");
  }

  const objective = question.choices.length > 0;
  const correct =
    objective || sum
      ? scoreOf(grade(guideFor(question, sum?.key), selected))
      : rating
        ? rating === "correct"
        : null;

  const answeredAt = new Date().toISOString();
  const revision = sum ? await readRevision("answer", question.id) : undefined;
  const previous = object(revision?.entry?.value);
  const writing =
    sum && typeof previous.writing === "string" ? previous.writing : answer;

  await writeEntry(
    {
      collection: "answer",
      recordId: question.id,
      value: {
        ...previous,
        questionId: question.id,
        questionNumber: question.number,
        questionTitle: title,
        choice: objective || sum ? selected : "",
        ...(codes ? { answerFormat: "sum", assertionCodes: codes } : {}),
        writing: objective ? "" : writing,
        selfAssessment: rating,
        correct,
        review: marked,
        answeredAt,
        href: route("questoes", question.id),
        institutionName: question.exam.institution.shortName,
        year: question.exam.year,
        subject: question.subject?.name,
      },
    },
    revision?.token,
  );

  return { correct, answeredAt };
}

export function assessmentMessage(correct: boolean | null) {
  if (correct === null) {
    return "Resposta salva no caderno.";
  }

  return correct
    ? "Resposta salva como correta."
    : "Resposta salva. Consulte a resolução para revisar.";
}

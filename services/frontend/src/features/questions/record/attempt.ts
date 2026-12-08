import { useCallback, useRef, useState } from "react";
import { type Attempt, saveAttempt, setReview } from "~/features/notebook/local";
import { grade, propositions, sum } from "~/features/questions/answer/grading";
import type { Question } from "~/features/questions/reader";
import { examTitle, statementExcerpt } from "~/ui/practice";
import { signedIn } from "~/ui/session";
import { assessment, recordedCodes, useRecorded } from "./history";

type Result = { correct: boolean | null; value: string };

export function useAttempt(q: Question) {
  const [choice, choose] = useState("");
  const [codes, select] = useState<string[]>([]);
  const [self, assess] = useState("later");
  const [review, mark] = useState(false);
  const [result, report] = useState<Result | null>(null);
  const [error, warn] = useState("");
  const [saving, busy] = useState(false);
  const writing = useRef(false);
  const numeric = propositions(q).length > 0;
  const value = numeric ? String(sum(codes)).padStart(2, "0") : choice.trim();
  const title = q.topic?.name ?? `Questão ${q.number}`;

  const restore = useCallback(
    (record: Attempt) => {
      mark(!!record.reviewLater);

      if (record.choice) {
        choose(record.choice);
        select(recordedCodes(q, record.choice));
        assess(assessment(record.correct));
        report({ value: record.choice, correct: record.correct });
      }
    },
    [q],
  );
  const [unavailable, setUnavailable] = useRecorded(q, restore);

  async function submit() {
    if (writing.current) {
      return;
    }

    writing.current = true;
    busy(true);
    const correct = grade(q, value, self);

    try {
      if (signedIn()) {
        await saveAttempt(attempt(q, value, correct, title));
      }

      setUnavailable(false);
      report({ correct, value });
      warn("");
    } catch {
      warn("Não foi possível registrar a resposta.");
    } finally {
      writing.current = false;
      busy(false);
    }
  }

  async function toggle(marked: boolean) {
    try {
      await setReview(q.id, marked, title, address());
      mark(marked);
    } catch {
      warn("Não foi possível salvar a marcação.");
    }
  }

  return {
    choice,
    choose,
    codes,
    select,
    self,
    assess,
    review,
    toggle,
    result,
    error,
    unavailable,
    dismissError: () => warn(""),
    saving,
    numeric,
    value,
    submit,
  };
}

function attempt(q: Question, choice: string, correct: boolean | null, title: string) {
  return {
    questionId: q.id,
    choice,
    correct,
    title,
    url: address(),
    subject: q.subject?.name,
    subjectSlug: q.subject?.slug,
    excerpt: statementExcerpt(q.statementPreview, q.statement),
    exam: examTitle(q.exam),
    number: q.number,
  };
}

function address() {
  const url = new URL(location.href);
  url.searchParams.delete("lista");

  return url.pathname + url.search;
}

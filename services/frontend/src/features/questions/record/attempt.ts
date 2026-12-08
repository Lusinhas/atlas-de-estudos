import { type RefObject, useCallback, useRef, useState } from "react";
import { type Attempt, saveAttempt, setReview } from "~/features/notebook/local";
import { grade, propositions, sum } from "~/features/questions/answer/grading";
import type { Question } from "~/features/questions/reader";
import { examTitle, statementExcerpt } from "~/ui/practice";
import { signedIn } from "~/ui/session";
import { assessment, recordedCodes, useRecorded } from "./history";

type Result = { correct: boolean | null; value: string };

export function useAttempt(q: Question) {
  const { recall, settle, ...answer } = useAnswer(q);
  const [review, mark] = useState(false);
  const [error, warn] = useState("");
  const [saving, busy] = useState(false);
  const writing = useRef(false);
  const title = q.topic?.name ?? `Questão ${q.number}`;
  const restore = useCallback(
    (record: Attempt) => {
      mark(!!record.reviewLater);
      recall(record);
    },
    [recall],
  );
  const history = useRecorded(q, restore);

  async function submit() {
    if (writing.current) {
      return;
    }

    writing.current = true;
    busy(true);
    const { value } = answer;
    const correct = grade(q, value, answer.self);

    try {
      if (signedIn()) {
        await saveAttempt(attempt(q, value, correct, title));
      }

      history.setUnavailable(false);
      settle({ correct, value });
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
    ...answer,
    review,
    toggle,
    error,
    loading: history.loading,
    unavailable: history.unavailable,
    dismissError: () => warn(""),
    saving,
    submit,
  };
}

function useAnswer(q: Question) {
  const [choice, setChoice] = useState("");
  const [codes, setCodes] = useState<string[]>([]);
  const [self, setSelf] = useState("later");
  const [result, report] = useState<Result | null>(null);
  const edited = useRef(false);
  const numeric = propositions(q).length > 0;
  const value = numeric ? String(sum(codes)).padStart(2, "0") : choice.trim();

  const recall = useCallback(
    (record: Attempt) => {
      if (!record.choice || edited.current) {
        return;
      }

      setChoice(record.choice);
      setCodes(recordedCodes(q, record.choice));
      setSelf(assessment(record.correct));
      report({ value: record.choice, correct: record.correct });
    },
    [q],
  );
  const settle = useCallback((next: Result) => {
    edited.current = false;
    report(next);
  }, []);

  return {
    choice,
    choose: edit(edited, setChoice),
    codes,
    select: edit(edited, setCodes),
    self,
    assess: edit(edited, setSelf),
    result,
    numeric,
    value,
    recall,
    settle,
  };
}

function edit<T>(edited: RefObject<boolean>, set: (next: T) => void) {
  return (next: T) => {
    edited.current = true;
    set(next);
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

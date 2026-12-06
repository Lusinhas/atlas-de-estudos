import { useEffect, useState } from "react";
import { listAttempts, saveAttempt, setReview } from "~/features/notebook/local";
import { grade, propositions, sum } from "~/features/questions/answer/grading";
import type { Question } from "~/features/questions/reader";

export function useAttempt(q: Question) {
  const [choice, choose] = useState("");
  const [codes, select] = useState<string[]>([]);
  const [self, assess] = useState("later");
  const [review, mark] = useState(false);
  const [result, report] = useState<{ correct: boolean | null; value: string } | null>(
    null,
  );
  const [error, warn] = useState("");
  const [unavailable, setUnavailable] = useState(false);
  const [saving, busy] = useState(false);
  const numeric = propositions(q).length > 0;
  const value = numeric ? String(sum(codes)).padStart(2, "0") : choice.trim();
  const title = q.topic?.name ?? `Questão ${q.number}`;

  useEffect(() => {
    let active = true;
    listAttempts()
      .then((records) => {
        const record = records.find((row) => row.questionId === q.id);

        if (!active) {
          return;
        }

        setUnavailable(false);
        if (!record) {
          return;
        }

        mark(!!record.reviewLater);

        if (!record.choice) {
          return;
        }

        choose(record.choice);
        select(
          propositions(q)
            .map((item) => item.label)
            .filter((code) => (Number(code) & Number(record.choice)) !== 0),
        );
        assess(
          record.correct === null ? "later" : record.correct ? "correct" : "incorrect",
        );
        report({ value: record.choice, correct: record.correct });
      })
      .catch(() => {
        if (active) {
          setUnavailable(true);
        }
      });

    return () => {
      active = false;
    };
  }, [q]);

  async function submit() {
    const correct = grade(q, value, self);
    busy(true);

    try {
      await saveAttempt({
        questionId: q.id,
        choice: value,
        correct,
        title,
        url: location.pathname + location.search,
        subject: q.subject?.name,
        subjectSlug: q.subject?.slug,
      });
      setUnavailable(false);
      report({ correct, value });
      warn("");
    } catch {
      warn("Não foi possível registrar a resposta.");
    } finally {
      busy(false);
    }
  }

  async function toggle(marked: boolean) {
    try {
      await setReview(q.id, marked, title, location.pathname + location.search);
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

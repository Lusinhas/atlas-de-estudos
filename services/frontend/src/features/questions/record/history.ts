import { useEffect, useState } from "react";
import { type Attempt, listAttempts } from "~/features/notebook/local";
import { propositions } from "~/features/questions/answer/grading";
import type { Question } from "~/features/questions/reader";
import { signedIn } from "~/ui/session";

export function useRecorded(q: Question, restore: (record: Attempt) => void) {
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    let active = true;

    if (!signedIn()) {
      return;
    }

    listAttempts()
      .then((records) => {
        const record = records.find((row) => row.questionId === q.id);

        if (active) {
          setUnavailable(false);
        }

        if (active && record) {
          restore(record);
        }
      })
      .catch(() => {
        if (active) {
          setUnavailable(true);
        }
      });

    return () => {
      active = false;
    };
  }, [q, restore]);

  return [unavailable, setUnavailable] as const;
}

export function recordedCodes(q: Question, choice: string) {
  return propositions(q)
    .map((item) => item.label)
    .filter((code) => (Number(code) & Number(choice)) !== 0);
}

export function assessment(correct: boolean | null) {
  if (correct === null) {
    return "later";
  }

  return correct ? "correct" : "incorrect";
}

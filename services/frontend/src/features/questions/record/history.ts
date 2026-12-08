import { useEffect, useState } from "react";
import { type Attempt, followRecords, listAttempts } from "~/features/notebook/local";
import { propositions } from "~/features/questions/answer/grading";
import type { Question } from "~/features/questions/reader";
import { signedIn } from "~/ui/session";

interface Recorded {
  available: boolean;
  record?: Attempt;
}

export function useRecorded(q: Question, restore: (record: Attempt) => void) {
  const [loading, setLoading] = useState(true);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    if (!signedIn()) {
      setLoading(false);
      return;
    }

    return followRecords(
      () => recorded(q.id),
      ({ available, record }) => {
        setUnavailable(!available);
        setLoading(false);

        if (record) {
          restore(record);
        }
      },
    );
  }, [q, restore]);

  return { loading, unavailable, setUnavailable };
}

async function recorded(id: string): Promise<Recorded> {
  try {
    const records = await listAttempts();

    return { available: true, record: records.find((row) => row.questionId === id) };
  } catch {
    return { available: false };
  }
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

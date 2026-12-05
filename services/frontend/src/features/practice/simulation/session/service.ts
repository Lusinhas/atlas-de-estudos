import { saveAttempt } from "~/features/notebook/local";
import type { Choice } from "~/features/practice/question/reader";
import { PracticeApi } from "~/features/practice/transport";
import type { Block } from "~/features/practice/ui/layout";
import type { Item, Score, Session } from "./state";

export interface Detail {
  context?: Block[];
  statement: Block[];
  choices: Choice[];
}

const api = new PracticeApi((path, init) => fetch(path, init));

export function draw(query: URLSearchParams) {
  return api.read<{ items: Item[] }>(`simulations?${query}`);
}

export function detail(id: string) {
  return api.read<Detail>(`simulations/${encodeURIComponent(id)}`);
}

export function gradeSession(s: Session) {
  const answers = s.items.map(({ id, revision }) => ({
    id,
    revision,
    choice: s.choices[id] || null,
  }));

  return api.read<Score>("simulations", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ answers }),
  });
}

export async function recordScore(s: Session, score: Score, owner: string) {
  for (const result of score.items) {
    if (!result.choice || !["incorrect", "correct"].includes(result.status)) {
      continue;
    }

    const item = s.items.find((i) => i.id === result.id);
    await saveAttempt(
      {
        questionId: result.id,
        choice: result.choice,
        correct: result.status === "correct",
        title: `${item?.board} · Questão ${item?.number}`,
        subject: item?.subject,
        subjectSlug: item?.subjectSlug,
        url: `/questoes/${result.id}`,
      },
      owner,
    );
  }
}

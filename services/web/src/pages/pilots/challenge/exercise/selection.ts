import { chooseSurprise, type SurpriseChallenge } from "@atlas/notebook";
import { useRef, useState } from "react";

export function useSelection(course: string, challenge: SurpriseChallenge) {
  const queue = useRef(Promise.resolve());
  const waiting = useRef(new Map<string, { choice: string }>());
  const [pending, update] = useState(new Map(waiting.current));
  const [error, fail] = useState("");

  function choose(id: string, choice: string) {
    const previous = waiting.current.get(id)?.choice ?? challenge.answers[id] ?? null;

    if (choice === previous) {
      return;
    }

    const edit = { choice };
    waiting.current.set(id, edit);
    update(new Map(waiting.current));
    fail("");

    queue.current = queue.current.then(async () => {
      try {
        await chooseSurprise(
          course,
          challenge.id,
          challenge.version,
          id,
          choice,
          previous,
        );
      } catch (cause) {
        fail(
          cause instanceof Error
            ? cause.message
            : "Não foi possível salvar a alternativa.",
        );
      } finally {
        if (waiting.current.get(id) === edit) {
          waiting.current.delete(id);
          update(new Map(waiting.current));
        }
      }
    });
  }

  return { choose, pending, error };
}

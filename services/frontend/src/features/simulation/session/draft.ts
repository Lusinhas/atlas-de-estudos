import { useCallback, useState } from "react";

import { type Attempt, loadAttempt, saveAttempt } from "../data";
import { account } from "../play";

export function useAttempt(owner: string) {
  const [stored, setStored] = useState(() => {
    try {
      return { attempt: loadAttempt(owner), failed: false };
    } catch {
      return { attempt: undefined, failed: true };
    }
  });

  const persist = useCallback(
    (attempt?: Attempt) => {
      try {
        saveAttempt(owner, attempt);
        setStored({ attempt, failed: false });
        return true;
      } catch {
        setStored((previous) => ({ ...previous, failed: true }));
        return false;
      }
    },
    [owner],
  );

  const paper = stored.attempt?.paper;

  function choose(letter: string) {
    if (!paper || paper.sealed !== undefined || Date.now() >= paper.deadline) {
      return;
    }

    const id = paper.items[paper.index]?.id;

    if (!id) {
      return;
    }

    const choices = { ...paper.choices };
    if (letter) {
      choices[id] = letter;
    } else {
      delete choices[id];
    }

    persist({ paper: { ...account(paper, Date.now()), choices } });
  }

  function go(index: number) {
    if (
      !paper ||
      paper.sealed !== undefined ||
      Date.now() >= paper.deadline ||
      index === paper.index ||
      !paper.items[index]
    ) {
      return;
    }

    persist({ paper: { ...account(paper, Date.now()), index } });
  }

  return { ...stored, choose, go, persist };
}

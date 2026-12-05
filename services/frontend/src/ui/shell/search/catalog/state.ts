import { useEffect, useState } from "react";

import { queueSearch, type Resolution } from "./request";
import { type Suggestion, starters } from "./results";

export interface Matches {
  status: "initial" | "short" | "pending" | "error" | "ready";
  items: Suggestion[];
  previous?: Suggestion[];
}

export function useMatches(term: string, open: boolean): Matches {
  const [last, setLast] = useState<Resolution>();

  useEffect(() => {
    if (open && term.length >= 2) {
      return queueSearch(term, setLast);
    }
  }, [term, open]);

  if (!term) {
    return { status: "initial", items: starters };
  }

  if (term.length === 1) {
    return { status: "short", items: [] };
  }

  if (last?.term === term) {
    return last;
  }

  return { status: "pending", items: [], previous: last?.items ?? starters };
}

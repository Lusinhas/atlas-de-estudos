import { useEffect, useRef, useState } from "react";
import type { Row } from "~/features/editor/session/state";
import { json } from "~/ui/session";

const sources: Record<string, string> = {
  examId: "exams",
  moduleId: "modules",
  institutionId: "institutions",
};

const pause = 250;

export function useMatches(name: string, typed: string, initial: Row[] = []) {
  const known = useRef(new Map<string, Row>());
  const [found, setFound] = useState<Row[]>([]);
  const source = sources[name];

  useEffect(() => {
    const term = typed.trim();

    if (!source || term.length < 2) {
      return;
    }

    const request = new AbortController();
    const query = new URLSearchParams({ search: term, pageSize: "20" });
    const timer = setTimeout(() => {
      json(`/api/admin/${source}?${query}`, { signal: request.signal })
        .then((page) => setFound(page.items ?? []))
        .catch(() => undefined);
    }, pause);

    return () => {
      clearTimeout(timer);
      request.abort();
    };
  }, [source, typed]);

  for (const row of [...initial, ...found]) {
    known.current.set(String(row.id), row);
  }

  return [...known.current.values()];
}

export function useCurrent(name: string, value: string, initial: Row[] = []) {
  const [row, setRow] = useState<Row>();
  const source = sources[name];
  const listed = initial.some((item) => String(item.id) === value);

  useEffect(() => {
    if (!source || !value || listed) {
      return;
    }

    const request = new AbortController();

    json(`/api/admin/${source}/${encodeURIComponent(value)}`, {
      signal: request.signal,
    })
      .then((page) => setRow(page.item))
      .catch(() => undefined);

    return () => request.abort();
  }, [source, value, listed]);

  return row;
}

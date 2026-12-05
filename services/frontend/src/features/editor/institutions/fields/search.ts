import { useCallback, useRef, useState } from "react";
import { useResource } from "@/application/data/browser/resource";
import { readEditor } from "../catalog";

interface Record {
  id: string;
  title: string;
  year: number;
  phase: string;
  booklet: string;
}
interface Records {
  items: Record[];
  total: number;
  pageSize: number;
}

export function useExams(board: string) {
  const [search, query] = useState("");
  const [page, move] = useState(1);
  const bounds = useRef<{ board: string; search: string; pages: number } | null>(null);
  const load = useCallback(
    async (signal: AbortSignal) => {
      if (!board) {
        return { items: [], total: 0, pageSize: 20 };
      }

      const params = new URLSearchParams({
        institutionId: board,
        search,
        page: String(page),
      });

      const result = await readEditor<Records>(`/exams?${params}`, signal);

      if (!signal.aborted) {
        bounds.current = {
          board,
          search,
          pages: Math.ceil(result.total / result.pageSize),
        };
      }

      return result;
    },
    [board, search, page],
  );
  const resource = useResource(load);
  const {
    data: items = { items: [], total: 0, pageSize: 20 },
    failed,
    refresh,
  } = resource;

  function find(text: string) {
    query(text);
    move(1);
  }

  const last = bounds.current;
  const more = last?.board === board && last.search === search && page < last.pages;

  return { search, find, page, move, more, items, failed, refresh };
}

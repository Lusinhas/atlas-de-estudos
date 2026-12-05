import { useCallback, useEffect, useRef, useState } from "react";

import { privateOwner } from "@/features/personal/mistakes/records";
import { type Attempt, draw, grade, type Options, type Paper } from "../data";
import { account, begin } from "../play";

export function useOperations(owner: string, persist: (attempt?: Attempt) => boolean) {
  const active = useRef<AbortController | null>(null);
  const [busy, wait] = useState(false);
  const [problem, report] = useState("");

  useEffect(() => () => active.current?.abort(), []);

  const run = useCallback(
    async (operation: (signal: AbortSignal) => Promise<void>, failure: string) => {
      if (active.current) {
        return;
      }

      const request = new AbortController();
      active.current = request;
      wait(true);
      report("");

      try {
        await operation(request.signal);
      } catch {
        if (!request.signal.aborted) {
          report(failure);
        }
      } finally {
        active.current = null;

        if (!request.signal.aborted) {
          wait(false);
        }
      }
    },
    [],
  );

  function start(options: Options) {
    return run(async (signal) => {
      const items = await draw(options, signal);
      const current = await privateOwner();
      signal.throwIfAborted();

      if (current !== owner) {
        return;
      }

      if (!items.length) {
        report("Nenhuma questão disponível para a seleção.");
        return;
      }

      persist({ paper: begin(items, options.minutes, options.count) });
    }, "Não foi possível iniciar o simulado. Tente novamente.");
  }

  const finish = useCallback(
    (paper: Paper) => {
      return run(async (signal) => {
        const original = await privateOwner();
        signal.throwIfAborted();

        if (original !== owner) {
          return;
        }

        const sealed = paper.sealed ?? Math.min(Date.now(), paper.deadline);
        const snapshot = { ...account(paper, sealed), sealed };

        if (paper.sealed === undefined && !persist({ paper: snapshot })) {
          return;
        }

        const score = await grade(snapshot, signal);
        const current = await privateOwner();
        signal.throwIfAborted();

        if (current === owner) {
          persist({ paper: snapshot, score });
        }
      }, "Não foi possível corrigir o simulado. Suas respostas foram preservadas.");
    },
    [owner, persist, run],
  );

  function reset() {
    report("");
    persist();
  }

  return { busy, problem, start, finish, reset };
}

import { useCallback, useEffect, useRef, useState } from "react";
import type { Catalog } from "~/features/practice/catalog/bank";
import { Result } from "~/features/practice/simulation/reading";
import {
  gradeSession,
  move,
  persist,
  recordScore,
  restore,
  type Session,
} from "~/features/practice/simulation/session";
import { Active } from "./active";
import { Setup } from "./setup";

export function Runner({ catalog, owner }: { catalog: Catalog; owner: string }) {
  const [session, set] = useState<Session | null>(() => restore(owner));
  const [message, show] = useState("");
  const [grading, busy] = useState(false);
  const lock = useRef(false);
  const [time, tick] = useState(() => Date.now());

  useEffect(() => {
    try {
      persist(owner, session);
    } catch {
      show("Não foi possível guardar o simulado nesta aba.");
    }
  }, [session, owner]);

  useEffect(() => {
    if (!session || session.locked) {
      return;
    }

    const id = setInterval(() => tick(Date.now()), 500);

    return () => clearInterval(id);
  }, [session]);

  const finish = useCallback(
    async (s: Session) => {
      if (lock.current || s.score) {
        return;
      }

      lock.current = true;
      busy(true);
      show("");

      const settled = s.locked ? s : { ...move(s, s.index, Date.now()), locked: true };
      set(settled);

      try {
        const score = await gradeSession(settled);
        set({ ...settled, score });

        try {
          await recordScore(settled, score, owner);
        } catch {
          show("O resultado está disponível. Falha ao salvar no caderno.");
        }
      } catch {
        show("Não foi possível corrigir o simulado.");
      } finally {
        lock.current = false;
        busy(false);
      }
    },
    [owner],
  );

  useEffect(() => {
    if (session && !session.locked && time >= session.deadline) {
      void finish(session);
    }
  }, [time, session, finish]);

  return (
    <>
      {!session && <Setup catalog={catalog} start={set} />}
      {session?.score && (
        <Result
          session={session}
          restart={() => {
            set(null);
            show("");
          }}
        />
      )}
      {session && !session.score && (
        <Active
          session={session}
          now={time}
          update={set}
          finish={() => finish(session)}
          grading={grading}
        />
      )}
      <p role="status">{message}</p>
    </>
  );
}

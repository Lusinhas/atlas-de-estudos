import { useCallback, useEffect, useRef, useState } from "react";
import type { Catalog } from "~/features/practice/transport";
import { Result } from "~/features/simulations/reading";
import {
  gradeSession,
  move,
  persist,
  recordScore,
  restore,
  type Session,
} from "~/features/simulations/session";
import { Setup } from "~/features/simulations/setup";
import { Toast } from "~/ui/elements";
import { Active } from "./active";

export function Runner({ catalog, owner }: { catalog: Catalog; owner: string }) {
  const [session, set] = useState<Session | null>(() => restore(owner));
  const [message, show] = useState("");
  const [grading, busy] = useState(false);
  const lock = useRef(false);
  const panel = useRef<HTMLDivElement>(null);
  const stage = !session ? "setup" : session.score ? "result" : "active";
  const previous = useRef(stage);
  const [time, tick] = useState(() => Date.now());

  useEffect(() => {
    if (previous.current !== stage) {
      const title = panel.current?.querySelector("h2");
      title?.setAttribute("tabindex", "-1");
      title?.focus();
      previous.current = stage;
    }
  }, [stage]);

  useEffect(() => {
    try {
      persist(owner, session);
    } catch {
      show("Não foi possível guardar o simulado nesta aba.");
    }
  }, [session, owner]);

  const timed = session?.deadline != null && !session.locked;
  useEffect(() => {
    if (!timed) {
      return;
    }

    tick(Date.now());
    const id = setInterval(() => tick(Date.now()), 500);

    return () => clearInterval(id);
  }, [timed]);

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
    if (session?.deadline != null && !session.locked && time >= session.deadline) {
      void finish(session);
    }
  }, [time, session, finish]);

  return (
    <div ref={panel}>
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
      <Toast message={message} tone="error" dismiss={() => show("")} />
    </div>
  );
}

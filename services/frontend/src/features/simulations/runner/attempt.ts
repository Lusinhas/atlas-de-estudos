import { useCallback, useEffect, useRef, useState } from "react";
import {
  gradeSession,
  move,
  persist,
  recordScore,
  restore,
  type Session,
} from "~/features/simulations/session";
import { signedIn } from "~/ui/session";

type Notify = (message: string) => void;
type Store = (session: Session) => void;

export function useSimulation(owner: string) {
  const [session, set] = useState<Session | null>(() => restore(owner));
  const [message, show] = useState("");
  const time = useClock(session?.deadline != null && !session.locked);
  const { grading, finish } = useGrading(owner, set, show);

  useEffect(() => {
    try {
      persist(owner, session);
    } catch {
      show("Não foi possível guardar o simulado nesta aba.");
    }
  }, [session, owner]);

  useEffect(() => {
    if (session?.deadline != null && !session.locked && time >= session.deadline) {
      void finish(session);
    }
  }, [time, session, finish]);

  return { session, set, message, show, time, grading, finish };
}

function useClock(timed: boolean) {
  const [time, tick] = useState(() => Date.now());

  useEffect(() => {
    if (!timed) {
      return;
    }

    tick(Date.now());
    const id = setInterval(() => tick(Date.now()), 500);

    return () => clearInterval(id);
  }, [timed]);

  return time;
}

function useGrading(owner: string, set: Store, show: Notify) {
  const [grading, busy] = useState(false);
  const lock = useRef(false);

  const finish = useCallback(
    async (s: Session) => {
      if (lock.current || s.score) {
        return;
      }

      lock.current = true;
      busy(true);

      try {
        await grade(s, owner, set, show);
      } finally {
        lock.current = false;
        busy(false);
      }
    },
    [owner, set, show],
  );

  return { grading, finish };
}

async function grade(s: Session, owner: string, set: Store, show: Notify) {
  const settled = s.locked ? s : { ...move(s, s.index, Date.now()), locked: true };

  show("");
  set(settled);

  try {
    const score = await gradeSession(settled);
    set({ ...settled, score });
    if (signedIn()) {
      await recordScore(settled, score, owner).catch(() =>
        show("O resultado está disponível. Falha ao salvar no caderno."),
      );
    }
  } catch {
    show("Não foi possível corrigir o simulado.");
  }
}

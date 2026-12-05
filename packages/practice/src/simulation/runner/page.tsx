import { useCallback, useEffect, useRef, useState } from "react";
import type { Catalog } from "../../data";
import { Banner, Frame } from "../../ui";
import {
  gradeSession,
  move,
  persist,
  recordScore,
  restore,
  type Session,
} from "../session";
import { Active } from "./active";
import { Result } from "./result";
import { Setup } from "./setup";

export function Simulation({ catalog }: { catalog: Catalog }) {
  const [session, set] = useState<Session | null>(null);
  const [ready, load] = useState(false);
  const [message, show] = useState("");
  const [grading, busy] = useState(false);
  const lock = useRef(false);
  const [time, tick] = useState(() => Date.now());

  useEffect(() => {
    set(restore());
    load(true);
  }, []);

  useEffect(() => {
    if (!ready) {
      return;
    }
    try {
      persist(session);
    } catch {
      show("Não foi possível guardar o simulado nesta aba.");
    }
  }, [session, ready]);

  useEffect(() => {
    if (!session || session.locked) {
      return;
    }
    const id = setInterval(() => tick(Date.now()), 500);
    return () => clearInterval(id);
  }, [session]);

  const finish = useCallback(async (s: Session) => {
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
        await recordScore(settled, score);
      } catch {
        show("O resultado está disponível. Falha ao salvar no caderno.");
      }
    } catch {
      show("Não foi possível corrigir o simulado.");
    } finally {
      lock.current = false;
      busy(false);
    }
  }, []);

  useEffect(() => {
    if (session && !session.locked && time >= session.deadline) {
      void finish(session);
    }
  }, [time, session, finish]);

  return (
    <Frame label="Arquivo de provas" back="/provas">
      <Banner
        title="Simulados"
        description="Pratique com questões do acervo e confira seu desempenho."
        art="exams.webp"
      />
      {ready && !session && <Setup catalog={catalog} start={set} />}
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
    </Frame>
  );
}

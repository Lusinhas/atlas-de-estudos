import { useEffect } from "react";

import { Board, useClock } from "../play";
import { useAttempt, useOperations } from "../session";
import { Setup } from "../setup";
import { Result } from "./result";

export function Workspace({ owner }: { owner: string }) {
  const { attempt, failed, choose, go, persist } = useAttempt(owner);
  const { busy, problem, start, finish, reset } = useOperations(owner, persist);
  const { paper, score } = attempt ?? {};
  const now = useClock(Boolean(paper && !score));
  const remaining = paper
    ? Math.max(0, Math.ceil((paper.deadline - (paper.sealed ?? now)) / 1000))
    : 0;
  const automatic = paper && (remaining === 0 || paper.sealed !== undefined);

  useEffect(() => {
    if (paper && automatic && !score && !problem && !busy && !failed) {
      void finish(paper);
    }
  }, [paper, automatic, score, problem, busy, failed, finish]);

  if (failed) {
    return (
      <p className="notice" role="alert">
        Não foi possível guardar ou recuperar este simulado nesta sessão.
      </p>
    );
  }

  if (!paper) {
    return <Setup busy={busy} problem={problem} start={start} />;
  }

  if (score) {
    return <Result owner={owner} paper={paper} score={score} reset={reset} />;
  }

  return (
    <Board
      paper={paper}
      remaining={remaining}
      submitting={busy}
      problem={problem}
      go={go}
      choose={choose}
      finish={() => void finish(paper)}
    />
  );
}

import { loadSurprise, type SurpriseChallenge } from "@atlas/notebook";
import { useCallback, useEffect } from "react";

import { useResource } from "@/application/data/browser/resource";
import { Button } from "@/ui";
import { Actions } from "../presentation";
import { Submission } from "./submission";

interface Props {
  course: string;
  challenge: SurpriseChallenge;
  refresh(): void;
}

export default function Exercise({ course, challenge, refresh }: Props) {
  const read = useCallback(
    (signal: AbortSignal) => loadSurprise(course, challenge.id, signal),
    [course, challenge.id],
  );
  const {
    data: plan,
    failed: error,
    refresh: retry,
  } = useResource(read, challenge.version);

  useEffect(() => {
    if (plan === null) {
      refresh();
    }
  }, [plan, refresh]);

  return (
    <>
      {plan ? (
        <Submission
          key={plan.version}
          course={course}
          plan={plan}
          challenge={challenge}
          refresh={refresh}
          reload={retry}
        />
      ) : error ? (
        <Button onClick={retry}>Tentar carregar as três questões</Button>
      ) : (
        <p role="status">Carregando o treino…</p>
      )}
      {!plan && <Actions />}
    </>
  );
}

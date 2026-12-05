import type { QuestionDetailDto } from "@atlas/core";
import type { ReviewTask } from "@atlas/notebook";
import { useCallback } from "react";
import { useResource } from "@/application/data/browser/resource";

import { retrieve } from "@/application/data/catalog/request";
import { Button } from "@/ui";
import { Practice } from "./practice";

interface Props {
  task: ReviewTask;
  index: number;
  count: number;
  next(): void;
}

export function ReviewItem({ task, index, count, next }: Props) {
  const reader = useCallback(
    (signal: AbortSignal) =>
      retrieve<QuestionDetailDto>(`/questoes/${task.questionId}`, undefined, {
        signal,
      }),
    [task.questionId],
  );
  const { data: question, failed: error, refresh } = useResource(reader);

  const stage = error ? "error" : question ? "question" : "loading";

  return (
    <div className="reviewStage" key={stage}>
      {error ? (
        <>
          <p role="status">Não foi possível carregar a questão de revisão.</p>
          <Button onClick={refresh}>Tentar carregar a questão</Button>
        </>
      ) : question ? (
        <Practice
          task={task}
          question={question}
          index={index}
          count={count}
          next={next}
        />
      ) : (
        <p role="status">Carregando a questão…</p>
      )}
    </div>
  );
}

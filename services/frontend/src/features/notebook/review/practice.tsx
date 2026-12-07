import { useEffect, useRef, useState } from "react";
import type { Attempt } from "~/features/notebook/local";
import { relatedQuestion, scheduleReview } from "~/features/notebook/local";
import { useTask } from "~/features/notebook/shared";
import { AtlasIcon, Toast } from "~/ui/elements";

export function Practice({ attempt }: { attempt: Attempt }) {
  const [next, setNext] = useState("");
  const found = useRef<HTMLAnchorElement>(null);
  const task = useTask();
  const search = async () => {
    const target = await relatedQuestion(attempt.questionId, attempt.subjectSlug);

    if (!target) {
      return { info: "Nenhuma outra questão disponível para este assunto." };
    }

    setNext(target);
  };
  const schedule = async () => {
    if (!(await scheduleReview(attempt.questionId))) {
      return { info: "Não há práticas inéditas disponíveis para esta habilidade." };
    }
  };

  useEffect(() => {
    if (next) {
      found.current?.focus({ preventScroll: true });
    }
  }, [next]);

  return (
    <>
      {attempt.subjectSlug && !next && (
        <button
          type="button"
          className="button small"
          disabled={task.busy}
          onClick={() => task.run(search)}
        >
          <AtlasIcon name="search" size={16} />
          Buscar outra questão do assunto
        </button>
      )}
      {next && (
        <a ref={found} className="button small primary" href={next}>
          Resolver questão do mesmo assunto
          <AtlasIcon name="arrow" size={16} />
        </a>
      )}
      <button
        type="button"
        className="button small"
        disabled={task.busy}
        onClick={() => task.run(schedule, "Revisão agendada.")}
      >
        <AtlasIcon name="history" size={16} />
        Agendar revisão espaçada
      </button>
      <Toast {...task.notice} />
    </>
  );
}

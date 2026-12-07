import { useEffect, useRef, useState } from "react";
import type { Attempt } from "~/features/notebook/local";
import { relatedQuestion, scheduleReview } from "~/features/notebook/local";
import { href, reasonKey, reasons, useTask } from "~/features/notebook/shared";
import { AtlasIcon, PanelSummary, Toast } from "~/ui/elements";
import { Classify } from "./reasons";

type Props = { attempt: Attempt; page: ReturnType<typeof useTask> };

export function Mistake({ attempt, page }: Props) {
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
    <article className="list-row nb-mistake">
      <div className="nb-mistake-head">
        <div>
          {attempt.subject && <p className="eyebrow">{attempt.subject}</p>}
          <h3>
            <a href={href(attempt.url)}>{attempt.title || "Abrir questão"}</a>
          </h3>
        </div>
        <span className="tag warning">
          {reasons[reasonKey(attempt.reason ?? "")] ?? attempt.reason}
        </span>
      </div>
      <div className="actions">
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
      </div>
      <Toast {...task.notice} />
      <details className="disclosure nb-classify">
        <PanelSummary>
          Editar classificação
          <AtlasIcon name="down" size={16} />
        </PanelSummary>
        <div className="disclosure-content">
          <Classify attempt={attempt} page={page} />
        </div>
      </details>
    </article>
  );
}

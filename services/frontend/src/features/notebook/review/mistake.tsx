import { useState } from "react";
import type { Attempt } from "~/features/notebook/local";
import { scheduleReview } from "~/features/notebook/local";
import { href, reasonKey, reasons, useTask } from "~/features/notebook/shared";
import { ButtonLink, Icon, PanelSummary, Toast } from "~/ui/elements";

import { Classify } from "./reasons";

export function Mistake({ attempt }: { attempt: Attempt }) {
  const [next, setNext] = useState("");
  const task = useTask();
  const search = async () => {
    const q = new URLSearchParams({
      subjects: attempt.subjectSlug ?? "",
      pageSize: "24",
    });
    const response = await fetch(`/api/questions?${q}`);

    if (!response.ok) {
      throw new Error("Não foi possível consultar o banco de questões.");
    }

    const item = (await response.json()).items?.find(
      (item: { id: string }) => item.id !== attempt.questionId,
    );

    if (!item) {
      return { info: "Nenhuma outra questão disponível para este assunto." };
    }

    setNext(`/questoes/${encodeURIComponent(item.id)}`);
  };

  return (
    <article className="panel nb-mistake">
      <header>
        <div>
          {attempt.subject && <p>{attempt.subject}</p>}
          <h3>
            <a href={href(attempt.url)}>{attempt.title || "Abrir questão"}</a>
          </h3>
        </div>
        <span>{reasons[reasonKey(attempt.reason ?? "")] ?? attempt.reason}</span>
      </header>
      <div className="actions">
        {attempt.subjectSlug && !next && (
          <button
            type="button"
            className="button"
            disabled={task.busy}
            onClick={() => task.run(search)}
          >
            <Icon name="search" size={16} />
            Buscar outra questão do assunto
          </button>
        )}
        {next && <ButtonLink href={next}>Resolver questão do mesmo assunto</ButtonLink>}
        <button
          type="button"
          className="button"
          disabled={task.busy}
          onClick={() =>
            task.run(async () => {
              if (!(await scheduleReview(attempt.questionId))) {
                return {
                  info: "Não há práticas inéditas disponíveis para esta habilidade.",
                };
              }
            }, "Revisão agendada.")
          }
        >
          <Icon name="history" size={16} />
          Agendar revisão espaçada
        </button>
      </div>
      <Toast {...task.notice} />
      <details className="disclosure">
        <PanelSummary className="press-feedback">
          Editar classificação <Icon name="down" size={16} />
        </PanelSummary>
        <div className="disclosure-content">
          <Classify attempt={attempt} />
        </div>
      </details>
    </article>
  );
}

import { useState } from "react";
import type { Attempt } from "~/features/notebook/local";
import { listAttempts, scheduleReview } from "~/features/notebook/local";
import { href, Notice, useLoad, useTask } from "~/features/notebook/screens/shared";
import { ButtonLink } from "~/ui/elements";

import { Classify, Counts } from "./reasons";

function Mistake({ attempt }: { attempt: Attempt }) {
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
      throw new Error("Nenhuma outra questão disponível para este assunto.");
    }

    setNext(`/questoes/${encodeURIComponent(item.id)}`);
  };

  return (
    <article className="panel">
      <h3>{attempt.title}</h3>
      <p>{attempt.subject}</p>
      <a href={href(attempt.url)}>Abrir questão</a>
      <Classify attempt={attempt} />
      <div className="actions">
        {attempt.subjectSlug && (
          <button
            type="button"
            className="button"
            disabled={task.busy}
            onClick={() => task.run(search)}
          >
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
                throw new Error(
                  "Não há práticas inéditas disponíveis para esta habilidade.",
                );
              }
            }, "Revisão agendada.")
          }
        >
          Agendar revisão espaçada
        </button>
      </div>
      <Notice text={task.message} />
    </article>
  );
}

export function Errors() {
  const { value, error } = useLoad(listAttempts, []);
  const marked = value.filter((row) => row.reason);

  return (
    <section>
      <Notice text={error} />
      {marked.length ? (
        <>
          <Counts items={marked} />
          <h2>Questões classificadas</h2>
          {marked.map((item) => (
            <Mistake key={item.questionId} attempt={item} />
          ))}
        </>
      ) : (
        <p className="panel">
          Ao errar uma questão, escolha um motivo no resultado para registrar aqui.
        </p>
      )}
    </section>
  );
}

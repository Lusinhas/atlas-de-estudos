import { useState } from "react";
import type { Step } from "~/features/notebook/local";
import { entries } from "~/features/notebook/local";
import { Notice, useLoad } from "~/features/notebook/shared";
import { ButtonLink } from "~/ui/elements";

export function Calendar() {
  const { value, error, refresh } = useLoad(entries, []);
  const [status, setStatus] = useState<"ready" | "pending" | "done">("ready");
  const queried = status === "done";
  const live = value.filter((row) => !row.deletedAt);
  const plans = live.filter(
    (row) => row.collection === "setting" && Array.isArray(row.value.steps),
  );
  const steps = plans.flatMap((row) => row.value.steps as Step[]);
  const answer = (id: string) =>
    live.find((row) => row.collection === "answer" && row.recordId === id);
  const due = steps
    .filter((step) => Date.parse(step.due) <= Date.now() && !answer(step.id))
    .slice(0, 3);

  async function consult() {
    setStatus("pending");
    await refresh();
    setStatus("done");
  }

  return (
    <>
      <section className="panel nb-review" aria-label="Praticar o que está na hora">
        <h2>Praticar o que está na hora</h2>
        <div className="nb-review-session">
          <p role={queried ? "status" : undefined}>
            {queried && !due.length
              ? "Nenhuma revisão vence hoje."
              : "Cada sessão traz até três questões diferentes das já apresentadas."}
          </p>
          <button
            type="button"
            className="button primary"
            disabled={status === "pending"}
            aria-busy={status === "pending"}
            onClick={consult}
          >
            {status === "pending"
              ? "Consultando revisões…"
              : "Consultar revisões de hoje"}
          </button>
          {queried && due.length > 0 && (
            <ul>
              {due.map((step) => (
                <li key={step.id}>
                  <a href={`/questoes/${encodeURIComponent(step.id)}`}>
                    Abrir questão de revisão
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
      <section>
        <div className="nb-section">
          <h2>Seu calendário</h2>
          <ButtonLink href="/caderno?fila=revisao">
            Abrir fila manual de revisão
          </ButtonLink>
        </div>
        <Notice text={error} />
        {!steps.length && (
          <p>
            Ao errar uma questão de frações ou porcentagem, ou marcá-la para revisar,
            você poderá agendar uma retomada.
          </p>
        )}
        {plans.map((plan) => (
          <article className="panel" key={plan.recordId}>
            <h3>{String(plan.value.title ?? "Revisão da habilidade")}</h3>
            <ol>
              {(plan.value.steps as Step[]).map((step) => (
                <li key={step.id}>
                  {new Date(step.due).toLocaleDateString("pt-BR")} · {step.title}
                  {answer(step.id) ? (
                    <p>
                      Primeira tentativa em{" "}
                      {new Date(
                        String(
                          answer(step.id)?.value.firstAttemptAt ??
                            answer(step.id)?.updatedAt ??
                            "",
                        ),
                      ).toLocaleDateString("pt-BR")}
                    </p>
                  ) : (
                    Date.parse(step.due) <= Date.now() && (
                      <a href={`/questoes/${encodeURIComponent(step.id)}`}>
                        Abrir questão de revisão
                      </a>
                    )
                  )}
                </li>
              ))}
            </ol>
          </article>
        ))}
      </section>
    </>
  );
}

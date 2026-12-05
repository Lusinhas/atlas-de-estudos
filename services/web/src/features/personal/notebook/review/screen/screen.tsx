import { useEffect, useState } from "react";
import { Page, Section } from "../../../../../ui/styles";
import { type Entry, notebookEntries, subscribe } from "../../../state";
import { attempts, plans } from "../../../state/review";
import { ReviewStep } from "./step";

export function ReviewNotebook() {
  const [entries, setEntries] = useState<Entry[]>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    const refresh = () =>
      void notebookEntries().then(
        (value) => {
          if (active) {
            setEntries(value);
          }
        },
        () => {
          if (active) {
            setFailed(true);
          }
        },
      );
    refresh();
    const stop = subscribe(refresh);
    return () => {
      active = false;
      stop();
    };
  }, []);

  const history = attempts(entries ?? []);
  const scheduled = plans(entries ?? []);

  return (
    <Page
      title="Revisão espaçada"
      description="Volte aos assuntos em etapas e acompanhe suas primeiras tentativas."
      back={{ href: "/caderno", label: "Meu caderno" }}
    >
      {failed && (
        <p role="alert">Não foi possível consultar as revisões deste caderno.</p>
      )}
      {!entries && !failed && <p role="status">Abrindo revisões…</p>}
      {entries && scheduled.length === 0 && (
        <p className="panel">
          Agende uma revisão ao errar uma questão elegível de frações ou porcentagem.
        </p>
      )}
      {scheduled.map((plan) => (
        <Section key={plan.sourceId} title={plan.title}>
          <div className="panel">
            <p>Assunto: {plan.skill}</p>
            <ol>
              {plan.steps.map((step) => {
                const done = history.find(
                  (attempt) =>
                    attempt.sourceId === plan.sourceId &&
                    attempt.questionId === step.id,
                );

                return (
                  <ReviewStep
                    key={step.id}
                    step={step}
                    completedAt={done?.answeredAt}
                  />
                );
              })}
            </ol>
          </div>
        </Section>
      ))}
    </Page>
  );
}

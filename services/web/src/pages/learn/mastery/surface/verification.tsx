import { useState } from "react";
import { BusyLabel, Button, Icon } from "@/ui";
import { Questions } from "../challenge";
import { MasteryFrame } from "./frame";
import type { Mastery } from "./state";

interface Props {
  mastery: Mastery;
  title: string;
  href: string;
}

export function Verification({ mastery, title, href }: Props) {
  const { lookup, verified, progress } = mastery;
  const [attempt, setAttempt] = useState(0);
  const plan = lookup.plan;
  const started = attempt > 0 && plan;

  return (
    <section className="lessonMastery" id="verificacao" aria-labelledby="mastery-title">
      <MasteryFrame className="verificationPanel">
        <header className="verificationHead">
          <Icon name={verified ? "check" : "exam"} size={22} />
          <div>
            <h2 id="mastery-title">Verificação da aula</h2>
            {plan ? (
              <p className="verificationCriteria">
                <span>3 questões</span>
                <span>Mínimo de 2 acertos</span>
              </p>
            ) : (
              <p
                className="verificationMessage"
                role={lookup.failed && !lookup.retrying ? "alert" : "status"}
              >
                {lookup.absent
                  ? "Esta aula ainda não tem uma verificação disponível."
                  : lookup.retrying
                    ? "Tentando carregar as questões novamente…"
                    : lookup.failed
                      ? "Não foi possível carregar as questões."
                      : "Carregando as questões…"}
              </p>
            )}
          </div>
          {!started && (plan || lookup.failed) && (
            <Button
              className={lookup.failed ? "verificationRetryAction" : undefined}
              aria-disabled={lookup.retrying || undefined}
              aria-busy={lookup.retrying || undefined}
              variant={lookup.failed || verified ? "light" : undefined}
              onClick={
                lookup.failed
                  ? () => {
                      if (!lookup.retrying) {
                        lookup.retry();
                      }
                    }
                  : () => setAttempt(1)
              }
            >
              {lookup.failed ? (
                <>
                  <Icon name="history" size={17} />
                  <BusyLabel
                    busy={Boolean(lookup.retrying)}
                    idle="Tentar novamente"
                    working="Tentando…"
                  />
                </>
              ) : (
                <>
                  {verified ? "Refazer verificação" : "Iniciar verificação"}
                  <Icon name={verified ? "history" : "arrow"} size={16} />
                </>
              )}
            </Button>
          )}
        </header>
        {started ? (
          <div className="masteryBody">
            <Questions
              key={`${started.version}:${attempt}`}
              plan={started}
              title={title}
              href={href}
              completed={progress.completed}
              reload={lookup.retry}
              restart={() => setAttempt((value) => value + 1)}
            />
          </div>
        ) : (
          plan && (
            <div className="verificationStatus">
              <Icon
                name={verified && progress.completed ? "check" : "book"}
                size={16}
              />
              <p>
                {verified
                  ? progress.completed
                    ? "Verificação concluída. Sua Aula rápida está liberada."
                    : "Verificação concluída. Conclua a leitura para liberar a Aula rápida."
                  : progress.completed
                    ? "Leitura concluída. A aprovação libera a Aula rápida."
                    : "Conclua a leitura e a verificação para liberar a Aula rápida."}
              </p>
            </div>
          )
        )}
      </MasteryFrame>
    </section>
  );
}

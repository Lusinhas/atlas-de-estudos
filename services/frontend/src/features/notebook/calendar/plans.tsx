import type { Entry } from "~/features/notebook/database";
import type { Step } from "~/features/notebook/local";
import { Notice } from "~/features/notebook/shared";
import { AtlasIcon, ButtonLink } from "~/ui/elements";
import { Stage } from "./stage";

type Lookup = (id: string) => Entry | undefined;
type Props = { plans: Entry[]; answered: Lookup; error: string };

export function Plans({ plans, answered, error }: Props) {
  return (
    <section className="nb-plans" aria-labelledby="nb-plans-title">
      <div className="section-head">
        <h2 id="nb-plans-title">Seu calendário</h2>
        <ButtonLink href="/caderno?fila=revisao">
          <AtlasIcon name="bookmark" size={16} />
          Abrir fila manual de revisão
        </ButtonLink>
      </div>
      <Notice text={error} />
      {plans.length ? (
        <div className="nb-plan-list">
          {plans.map((plan) => (
            <article className="window nb-plan" key={plan.recordId}>
              <h3 className="window-title">
                {String(plan.value.title ?? "Revisão da habilidade")}
              </h3>
              <ol className="nb-steps">
                {(plan.value.steps as Step[]).map((step, index) => (
                  <Stage
                    key={step.id}
                    step={step}
                    index={index}
                    done={answered(step.id)}
                  />
                ))}
              </ol>
            </article>
          ))}
        </div>
      ) : (
        <div className="panel empty nb-empty">
          <h3>Nenhuma revisão agendada</h3>
          <p>
            Ao errar uma questão de frações ou porcentagem, ou marcá-la para revisar,
            você poderá agendar uma retomada.
          </p>
          <ButtonLink primary href="/caderno/erros">
            <AtlasIcon name="error" size={16} />
            Abrir caderno de erros
          </ButtonLink>
        </div>
      )}
    </section>
  );
}

import type { Entry } from "~/features/notebook/database";
import { Box } from "~/features/notebook/layout";
import type { Step } from "~/features/notebook/local";
import { Notice } from "~/features/notebook/shared";
import { AtlasIcon, ButtonLink } from "~/ui/elements";
import { Stage } from "./stage";

type Lookup = (id: string) => Entry | undefined;
type Props = { plans: Entry[]; answered: Lookup; error: string };

export function Plans({ plans, answered, error }: Props) {
  const total = plans.reduce((sum, plan) => sum + steps(plan).length, 0);

  return (
    <Box
      id="nb-plans-title"
      title="Seu calendário"
      className="nb-plans"
      meta={total > 0 && <p>{total === 1 ? "1 retomada" : `${total} retomadas`}</p>}
    >
      <Notice text={error} />
      {plans.length ? (
        plans.map((plan, index) => (
          <Plan key={plan.recordId} plan={plan} index={index} answered={answered} />
        ))
      ) : (
        <div className="nb-empty">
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
      <footer className="nb-foot">
        <a className="button small" href="/caderno?fila=revisao">
          <AtlasIcon name="bookmark" size={16} />
          Abrir fila manual de revisão
        </a>
      </footer>
    </Box>
  );
}

type PlanProps = { plan: Entry; index: number; answered: Lookup };

function Plan({ plan, index, answered }: PlanProps) {
  const list = steps(plan);
  const done = list.filter((step) => answered(step.id)).length;

  return (
    <article className="nb-plan">
      <header className="nb-group">
        <span className="nb-marker" aria-hidden="true">
          {String(index + 1).padStart(2, "0")}
        </span>
        <h3>{String(plan.value.title ?? "Revisão da habilidade")}</h3>
        <p className="nb-meta">
          {done} de {list.length} concluídas
        </p>
      </header>
      <ol className="nb-rows nb-steps">
        {list.map((step, position) => (
          <Stage key={step.id} step={step} index={position} done={answered(step.id)} />
        ))}
      </ol>
    </article>
  );
}

function steps(plan: Entry) {
  return plan.value.steps as Step[];
}

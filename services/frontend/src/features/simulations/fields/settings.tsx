import { ceiling, fit, type Plan, supply } from "~/features/simulations/plan";
import { maximum } from "~/features/simulations/session";
import { Quantity } from "./quantity";

export function Settings({ plan }: { plan: Plan }) {
  return (
    <>
      <Quantity
        name="count"
        label="Número de questões"
        subject="o número de questões"
        maximum={fit(maximum.questions, plan.total)}
        value={plan.count}
        change={plan.setCount}
        presets={{ values: [5, 10, 20, 45], unit: "questões", limit: plan.total }}
        hint={supply(plan.total)}
        limit={ceiling(plan.total)}
        error={plan.problems.count}
      />
      <Quantity
        name="duration"
        label="Duração (minutos)"
        subject="a duração"
        maximum={maximum.minutes}
        value={plan.duration}
        change={plan.setDuration}
        disabled={plan.unlimited}
        presets={{ values: [30, 60, 90], unit: "minutos" }}
        limit={`O limite é de ${maximum.minutes} minutos.`}
        error={plan.problems.duration}
      />
      <label className="sim-unlimited">
        <span>Sem limite de tempo</span>
        <input
          type="checkbox"
          role="switch"
          aria-checked={plan.unlimited}
          checked={plan.unlimited}
          onChange={(event) => plan.toggle(event.target.checked)}
        />
      </label>
    </>
  );
}

import type { Plan } from "~/features/simulations/plan";
import { maximum, planProblems } from "~/features/simulations/session";
import { Icon } from "~/ui/elements";

function estimate(count: number, duration: number) {
  const seconds = Math.round((duration * 60) / count);
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;

  return [minutes && `${minutes} min`, rest && `${rest} s`].filter(Boolean).join(" ");
}

export function Pace({ plan }: { plan: Plan }) {
  const count = Number(plan.count);
  const time = plan.unlimited ? null : Number(plan.duration);
  const issues = planProblems(count, time, plan.total || maximum.questions);
  const pace =
    issues.count || issues.duration
      ? "Confira os valores"
      : time === null
        ? "No seu ritmo"
        : estimate(count, time);

  return (
    <p className="sim-pace" aria-live="polite" aria-atomic="true">
      <Icon name={plan.unlimited ? "untimed" : "clock"} size={20} />
      <span>{plan.unlimited ? "Sem limite de tempo" : "Tempo médio por questão"}</span>
      <strong key={pace} className="arrive">
        {pace}
      </strong>
    </p>
  );
}

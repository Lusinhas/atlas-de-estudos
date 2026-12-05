import { Button } from "../../../../../ui/styles";
import type { Step } from "../../../state/review";

export function ReviewStep({
  step,
  completedAt,
}: {
  step: Step;
  completedAt?: string;
}) {
  const due = Date.parse(step.dueAt);
  const label = `${step.board} · ${step.year} · Questão ${step.number}`;

  return (
    <li className="atlas-review-step">
      <strong>{label}</strong>
      {completedAt ? (
        <p>Primeira tentativa em {date(completedAt)}.</p>
      ) : due > Date.now() ? (
        <p>Disponível em {date(step.dueAt)}.</p>
      ) : (
        <Button variant="secondary" href={`/questoes/${encodeURIComponent(step.id)}`}>
          Abrir questão de revisão
        </Button>
      )}
    </li>
  );
}

function date(input: string) {
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "short" }).format(
    new Date(input),
  );
}

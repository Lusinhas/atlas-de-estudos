import { amount } from "~/features/study/course";
import type { Stage } from "~/features/training/stages";
import { Icon } from "~/ui/elements";

interface Props {
  path: string;
  stage: Stage;
  stages: Stage[];
  done: Set<string>;
  member?: boolean;
}

interface StepProps {
  href: string;
  stage: Stage;
  number: number;
  current: boolean;
  done: Set<string>;
  member?: boolean;
}

export function Overview({ path, stage, stages, done, member }: Props) {
  return (
    <nav className="st-stages" aria-label="Etapas do treino">
      <ol>
        {stages.map((entry, index) => (
          <Step
            key={entry.id}
            href={`${path}?etapa=${entry.slug}`}
            stage={entry}
            number={index + 1}
            current={entry === stage}
            done={done}
            member={member}
          />
        ))}
      </ol>
    </nav>
  );
}

function Step({ href, stage, number, current, done, member }: StepProps) {
  const total = stage.items?.length ?? 0;
  const count = stage.items?.filter((item) => done.has(item.id)).length ?? 0;
  const complete = !!member && total > 0 && count === total;
  const label = amount(total, "atividade concluída", "atividades concluídas");

  return (
    <li>
      <a
        href={href}
        aria-current={current ? "page" : undefined}
        data-done={complete || undefined}
        data-invert=""
      >
        <span className="st-stages-number" aria-hidden="true">
          {complete ? <Icon name="correct" size={16} /> : number}
        </span>
        <span className="st-stages-title">{stage.title}</span>
        {member ? (
          <span className="st-stages-count">
            <span aria-hidden="true">
              {count}/{total}
            </span>
            <span className="visually-hidden">
              , {count} de {label}
            </span>
          </span>
        ) : (
          <span className="st-stages-count">
            {amount(total, "atividade", "atividades")}
          </span>
        )}
      </a>
    </li>
  );
}

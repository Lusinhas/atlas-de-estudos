import { amount } from "~/features/study/course";
import { Meter } from "~/features/study/layout";
import { SignIn, visitorNote } from "~/features/study/progress";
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

interface CountProps {
  count: number;
  total: number;
  member?: boolean;
}

export function Overview({ path, stage, stages, done, member }: Props) {
  const items = stages.flatMap((entry) => entry.items ?? []);
  const finished = items.filter((item) => done.has(item.id)).length;

  return (
    <section className="st-stepper" aria-label="Progresso e etapas">
      <header className="st-stepper-head">
        <h2 id="training-stages">Etapas do treino</h2>
        {member === false ? (
          <p className="st-visitor">
            {visitorNote}
            <SignIn label="Entrar" quiet />
          </p>
        ) : (
          <div className="st-stepper-tally">
            <Meter label="Seu progresso" value={finished} max={items.length} />
            <span>
              <b>{finished}</b> de {amount(items.length, "atividade", "atividades")}
            </span>
          </div>
        )}
      </header>
      <nav aria-labelledby="training-stages">
        <ol className="st-stepper-list">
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
    </section>
  );
}

function Step({ href, stage, number, current, done, member }: StepProps) {
  const total = stage.items?.length ?? 0;
  const count = stage.items?.filter((item) => done.has(item.id)).length ?? 0;
  const complete = total > 0 && count === total;

  return (
    <li>
      <a
        href={href}
        aria-current={current ? "page" : undefined}
        data-done={complete || undefined}
        data-invert=""
      >
        <span className="st-stepper-number" aria-hidden="true">
          {complete ? <Icon name="correct" size={16} /> : number}
        </span>
        <span className="st-stepper-title">{stage.title}</span>
        <Count count={count} total={total} member={member} />
      </a>
    </li>
  );
}

function Count({ count, total, member }: CountProps) {
  if (member === false) {
    return (
      <span className="st-stepper-count">
        {amount(total, "atividade", "atividades")}
      </span>
    );
  }

  return (
    <span className="st-stepper-count">
      <span aria-hidden="true">
        {count}/{total}
      </span>
      <span className="visually-hidden">
        , {count} de {amount(total, "atividade concluída", "atividades concluídas")}
      </span>
    </span>
  );
}

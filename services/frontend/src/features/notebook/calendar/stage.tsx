import type { Entry } from "~/features/notebook/database";
import type { Step } from "~/features/notebook/local";
import { Icon } from "~/ui/elements";

type Props = { step: Step; index: number; done?: Entry };

export function Stage({ step, index, done }: Props) {
  const open = Date.parse(step.due) <= Date.now();
  const [label, tone] = done
    ? ["Concluída", "success"]
    : open
      ? ["Disponível", "warning"]
      : [distance(step.due), ""];
  const first = String(done?.value.firstAttemptAt ?? done?.updatedAt ?? "");
  const state = done ? "done" : open ? "open" : "later";

  return (
    <li
      className="nb-step"
      data-state={state}
      data-invert={!done && open ? "" : undefined}
    >
      <span className="nb-index" aria-hidden="true">
        {done ? <Icon name="check" size={16} /> : index + 1}
      </span>
      <div className="nb-step-copy">
        <p className="nb-step-title">{step.title}</p>
        <p className="meta">
          <time dateTime={step.due}>{day(step.due)}</time>
          <span>
            <span className={`tag ${tone}`}>{label}</span>
          </span>
          {done && <span>Primeira tentativa em {day(first)}</span>}
        </p>
      </div>
      {!done && open && (
        <a className="nb-open" href={`/questoes/${encodeURIComponent(step.id)}`}>
          <span className="visually-hidden">
            Abrir questão de revisão: {step.title}
          </span>
          <Icon name="next" size={20} />
        </a>
      )}
    </li>
  );
}

export function day(value: string) {
  return new Date(value).toLocaleDateString("pt-BR");
}

function distance(value: string) {
  const days = Math.max(1, Math.ceil((Date.parse(value) - Date.now()) / 86_400_000));

  return days === 1 ? "Amanhã" : `Em ${days} dias`;
}

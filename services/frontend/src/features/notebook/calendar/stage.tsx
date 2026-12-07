import type { Entry } from "~/features/notebook/database";
import type { Step } from "~/features/notebook/local";
import { AtlasIcon } from "~/ui/elements";

type Props = { step: Step; index: number; done?: Entry };

export function Stage({ step, index, done }: Props) {
  const open = Date.parse(step.due) <= Date.now();
  const [label, tone] = done
    ? ["Concluída", "success"]
    : open
      ? ["Disponível", "warning"]
      : [distance(step.due), ""];
  const first = String(done?.value.firstAttemptAt ?? done?.updatedAt ?? "");

  return (
    <li className="nb-step" data-state={done ? "done" : open ? "open" : "later"}>
      <span className="nb-step-mark" aria-hidden="true">
        {index + 1}
      </span>
      <div className="nb-step-copy">
        <p className="nb-step-head">
          <time dateTime={step.due}>{day(step.due)}</time>
          <span className={`tag ${tone}`}>{label}</span>
        </p>
        <p className="nb-step-title">{step.title}</p>
        {done ? (
          <p className="nb-step-note">Primeira tentativa em {day(first)}</p>
        ) : (
          open && (
            <a
              className="button small"
              href={`/questoes/${encodeURIComponent(step.id)}`}
            >
              Abrir questão de revisão
              <AtlasIcon name="arrow" size={16} />
            </a>
          )
        )}
      </div>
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

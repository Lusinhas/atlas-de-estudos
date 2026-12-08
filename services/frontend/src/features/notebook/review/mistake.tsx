import { useId, useState } from "react";
import type { Attempt } from "~/features/notebook/local";
import {
  Fold,
  href,
  reasonKey,
  reasons,
  type useTask,
} from "~/features/notebook/shared";
import { Icon } from "~/ui/elements";
import { Practice } from "./practice";
import { Classify } from "./reasons";

type Props = { attempt: Attempt; page: ReturnType<typeof useTask> };

export function Mistake({ attempt, page }: Props) {
  const [editing, setEditing] = useState(false);
  const panel = useId();
  const url = href(attempt.url);

  return (
    <article className="nb-mistake arrive">
      <Facts attempt={attempt} />
      <h3>
        <a href={url}>{attempt.excerpt || attempt.title || "Abrir questão"}</a>
      </h3>
      <Correction attempt={attempt} />
      <div className="actions">
        {url && (
          <a className="button small primary" href={url}>
            Praticar de novo
            <Icon name="arrow" size={16} />
          </a>
        )}
        <Practice attempt={attempt} />
        <button
          type="button"
          className="button small quiet nb-edit"
          aria-expanded={editing}
          aria-controls={panel}
          onClick={() => setEditing(!editing)}
        >
          Editar classificação
          <Icon name="down" size={16} />
        </button>
      </div>
      <Fold open={editing} id={panel} className="nb-classify">
        <Classify attempt={attempt} page={page} />
      </Fold>
    </article>
  );
}

function Facts({ attempt }: { attempt: Attempt }) {
  const answered = new Date(String(attempt.answeredAt ?? ""));

  return (
    <p className="meta">
      {attempt.exam && <span>{attempt.exam}</span>}
      {attempt.number && <span>Questão {attempt.number}</span>}
      {attempt.subject && <span>{attempt.subject}</span>}
      {Number.isFinite(answered.getTime()) && (
        <span>
          Respondida em{" "}
          <time dateTime={answered.toISOString()}>
            {answered.toLocaleDateString("pt-BR")}
          </time>
        </span>
      )}
    </p>
  );
}

function Correction({ attempt }: { attempt: Attempt }) {
  const reason = reasons[reasonKey(attempt.reason ?? "")] ?? attempt.reason;

  return (
    <p className="meta nb-outcome">
      {attempt.choice && attempt.correct === false && (
        <span>
          <Icon name="close" size={14} />
          Sua resposta: <strong>{attempt.choice.toUpperCase()}</strong>
        </span>
      )}
      <span>
        Motivo: <strong>{reason}</strong>
      </span>
    </p>
  );
}

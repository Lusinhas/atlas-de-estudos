import { useId, useState } from "react";
import type { Attempt } from "~/features/notebook/local";
import {
  Fold,
  href,
  reasonKey,
  reasons,
  type useTask,
} from "~/features/notebook/shared";
import { AtlasIcon } from "~/ui/elements";
import { Practice } from "./practice";
import { Classify } from "./reasons";

type Props = { attempt: Attempt; page: ReturnType<typeof useTask> };

export function Mistake({ attempt, page }: Props) {
  const [editing, setEditing] = useState(false);
  const panel = useId();

  return (
    <article className="nb-mistake">
      <p className="nb-meta">
        {attempt.subject && <span>{attempt.subject}</span>}
        <span className="tag warning">
          {reasons[reasonKey(attempt.reason ?? "")] ?? attempt.reason}
        </span>
      </p>
      <h3>
        <a href={href(attempt.url)}>{attempt.title || "Abrir questão"}</a>
      </h3>
      <div className="actions">
        <Practice attempt={attempt} />
        <button
          type="button"
          className="button small quiet nb-edit"
          aria-expanded={editing}
          aria-controls={panel}
          onClick={() => setEditing(!editing)}
        >
          Editar classificação
          <AtlasIcon name="down" size={16} />
        </button>
      </div>
      <Fold open={editing} id={panel} className="nb-classify">
        <Classify attempt={attempt} page={page} />
      </Fold>
    </article>
  );
}

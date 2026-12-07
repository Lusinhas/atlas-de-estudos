import { useEffect, useRef } from "react";
import { afterTransitions } from "~/features/notebook/shared";
import { AtlasIcon } from "~/ui/elements";
import type { RecordItem } from "./model";

type Props = {
  item: RecordItem;
  leaving: boolean;
  left: () => void;
  remove: () => void;
};

export function Card({ item, leaving, left, remove }: Props) {
  const row = useRef<HTMLElement>(null);

  useEffect(() => {
    if (leaving && row.current) {
      return afterTransitions(row.current, left);
    }
  }, [leaving, left]);

  return (
    <article
      ref={row}
      className="list-row nb-record"
      data-leaving={leaving || undefined}
    >
      <div className="nb-record-body">
        <div className="nb-record-meta">
          <span className="tag area" data-area={item.area}>
            {item.kind}
          </span>
          {flags(item).map(([label, tone]) => (
            <span className={`tag ${tone}`} key={label}>
              {label}
            </span>
          ))}
          <Moment value={item.entry.updatedAt} />
        </div>
        <h3>{item.title}</h3>
        {item.body && <p className="nb-multiline">{summary(item)}</p>}
        <div className="actions nb-record-actions">
          {item.url && (
            <a className="button small" href={item.url}>
              Abrir conteúdo
              <AtlasIcon name="arrow" size={16} />
            </a>
          )}
          <button type="button" className="button small quiet" onClick={remove}>
            Remover registro
          </button>
        </div>
      </div>
    </article>
  );
}

function flags({ group, entry: { value } }: RecordItem) {
  const marks: [string, string][] = [];

  if (group === "answer" && typeof value.correct === "boolean") {
    marks.push(value.correct ? ["Correta", "success"] : ["Incorreta", "danger"]);
  }

  if (group === "answer" && value.review) {
    marks.push(["Na fila de revisão", "warning"]);
  }

  return marks;
}

function summary({ group, body }: RecordItem) {
  return group === "answer" && /^[a-z]$/i.test(body) ? `Alternativa ${body}` : body;
}

function Moment({ value }: { value: string }) {
  const date = new Date(value);

  return Number.isFinite(date.getTime()) ? (
    <time className="nb-record-date" dateTime={value}>
      {date.toLocaleDateString("pt-BR")}
    </time>
  ) : null;
}

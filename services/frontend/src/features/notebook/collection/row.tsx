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

export function Row({ item, leaving, left, remove }: Props) {
  const row = useRef<HTMLElement>(null);

  useEffect(() => {
    if (leaving && row.current) {
      return afterTransitions(row.current, left);
    }
  }, [leaving, left]);

  return (
    <article ref={row} className="nb-record" data-leaving={leaving || undefined}>
      <div className="nb-record-body">
        <span className="nb-mark" data-area={item.area} aria-hidden="true">
          <AtlasIcon name={item.icon} size={16} />
        </span>
        <div className="nb-record-copy">
          <Meta item={item} />
          <h3>{item.title}</h3>
          {item.body && <p className="nb-multiline">{summary(item)}</p>}
        </div>
        <div className="nb-record-actions">
          {item.url && (
            <a className="nb-open" href={item.url}>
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

function Meta({ item }: { item: RecordItem }) {
  const date = new Date(item.entry.updatedAt);

  return (
    <p className="nb-meta">
      <span className="nb-kind" data-area={item.area}>
        {item.kind}
      </span>
      {Number.isFinite(date.getTime()) && (
        <time dateTime={item.entry.updatedAt}>{date.toLocaleDateString("pt-BR")}</time>
      )}
      {flags(item).map(([label, tone]) => (
        <span className={`tag ${tone}`} key={label}>
          {label}
        </span>
      ))}
    </p>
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

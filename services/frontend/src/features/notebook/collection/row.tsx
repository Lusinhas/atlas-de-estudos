import { useEffect, useRef } from "react";
import { Marked, useFresh } from "~/features/notebook/highlight";
import { Icon } from "~/ui/elements";
import { afterMotion } from "~/ui/motion";
import type { RecordItem } from "./model";

type Props = {
  item: RecordItem;
  term: string;
  leaving: boolean;
  left: () => void;
  remove: () => void;
};

export function Row({ item, term, leaving, left, remove }: Props) {
  const row = useRef<HTMLElement>(null);
  const fresh = useFresh(item.entry.updatedAt);

  useEffect(() => {
    if (leaving && row.current) {
      return afterMotion(row.current, left);
    }
  }, [leaving, left]);

  return (
    <article
      ref={row}
      className="nb-record"
      data-leaving={leaving || undefined}
      data-fresh={fresh || undefined}
      data-invert={item.url ? "" : undefined}
    >
      <div className="nb-record-body">
        <span className="nb-mark" aria-hidden="true">
          <Icon name={item.icon} size={16} />
        </span>
        <div className="nb-record-copy">
          <Meta item={item} />
          <h3>
            <Marked text={item.title} term={term} />
          </h3>
          {item.body && (
            <p className="nb-multiline">
              <Marked text={item.excerpt} term={term} />
            </p>
          )}
        </div>
        {item.url && <Open item={item} />}
        <div className="nb-record-tools">
          <button
            type="button"
            className="button small quiet nb-remove"
            onClick={remove}
          >
            <Icon name="trash" size={16} />
            Remover<span className="visually-hidden"> registro</span>
          </button>
        </div>
      </div>
    </article>
  );
}

function Open({ item }: { item: RecordItem }) {
  return (
    <a className="nb-open" href={item.url}>
      <span className="visually-hidden">Abrir conteúdo: {item.title}</span>
      <span className="nb-open-label" aria-hidden="true">
        Abrir
      </span>
      <Icon name="next" size={20} />
    </a>
  );
}

function Meta({ item }: { item: RecordItem }) {
  const date = new Date(item.entry.updatedAt);

  return (
    <p className="meta">
      <span className="nb-kind">{item.kind}</span>
      {Number.isFinite(date.getTime()) && (
        <time dateTime={item.entry.updatedAt}>{when(date, item.copy)}</time>
      )}
      {item.marks.map(([label, glyph]) => (
        <span key={label} className="nb-flag">
          <Icon name={glyph} size={14} />
          {label}
        </span>
      ))}
    </p>
  );
}

function when(date: Date, copy: boolean) {
  const day = date.toLocaleDateString("pt-BR");

  if (!copy) {
    return day;
  }

  const time = date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

  return `${day} às ${time}`;
}

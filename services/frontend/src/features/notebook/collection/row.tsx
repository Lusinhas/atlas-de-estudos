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
        <span className="nb-mark" data-area={item.area} aria-hidden="true">
          <Icon name={item.icon} size={16} />
        </span>
        <div className="nb-record-copy">
          <Meta item={item} />
          <h3 className={item.passage ? "nb-anchor" : undefined}>
            <span>
              <Marked text={item.title} term={term} />
            </span>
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
      <span className="nb-kind" data-area={item.area}>
        {item.kind}
      </span>
      {Number.isFinite(date.getTime()) && (
        <time dateTime={item.entry.updatedAt}>{date.toLocaleDateString("pt-BR")}</time>
      )}
      {item.marks.map(([label, tone]) => (
        <span className={`tag ${tone}`} key={label}>
          {label}
        </span>
      ))}
    </p>
  );
}

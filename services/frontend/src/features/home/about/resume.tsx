import { useEffect, useState } from "react";
import { Icon } from "~/ui/elements";

interface Item {
  key: string;
  title: string;
  kind: string;
  icon: string;
  url: string;
}

interface ResumeProps {
  compact?: boolean;
}

export function Resume({ compact = false }: ResumeProps) {
  const [items, setItems] = useState<Item[] | null>(null);

  useEffect(() => {
    let active = true;

    recent()
      .then((list) => active && setItems(list))
      .catch(() => active && setItems([]));

    return () => {
      active = false;
    };
  }, []);

  if (compact && !items?.length) {
    return null;
  }

  return (
    <section
      className={compact ? "wrap resume" : "resume"}
      aria-labelledby="resume-titulo"
      aria-busy={!items}
    >
      <h2 id="resume-titulo">Continuar estudando</h2>
      {items === null ? <Waiting /> : items.length ? <Rows items={items} /> : <Blank />}
    </section>
  );
}

function Rows({ items }: { items: Item[] }) {
  return (
    <ul className="arrive">
      {items.map((item) => (
        <li key={item.key}>
          <a className="row-link" href={item.url} data-invert="">
            <Icon name={item.icon} size={20} />
            <span>
              <strong>{item.title}</strong>
              <small>{item.kind}</small>
            </span>
            <Icon name="arrow" size={16} />
          </a>
        </li>
      ))}
    </ul>
  );
}

function Blank() {
  return (
    <div className="resume-empty arrive">
      <span className="empty-tile" aria-hidden="true">
        <Icon name="notebook" size={20} />
      </span>
      <p>
        As aulas que você ler, as questões que responder e as suas anotações aparecem
        aqui para você continuar de onde parou.
      </p>
      <a className="button small" href="/caderno">
        Conhecer o caderno
      </a>
    </div>
  );
}

function Waiting() {
  return (
    <div className="resume-wait" aria-hidden="true">
      <span className="skeleton" />
      <span className="skeleton" />
    </div>
  );
}

async function recent(): Promise<Item[]> {
  const [{ entries }, { describe }] = await Promise.all([
    import("~/features/notebook/records"),
    import("~/features/notebook/collection/model"),
  ]);
  const rows = await entries();

  return rows
    .filter((row) => !row.deletedAt)
    .map(describe)
    .filter((item) => item.url)
    .sort((left, right) => right.entry.updatedAt.localeCompare(left.entry.updatedAt))
    .slice(0, 3)
    .map((item) => ({
      key: `${item.entry.collection}/${item.entry.recordId}`,
      title: item.title,
      kind: item.kind,
      icon: item.icon,
      url: item.url ?? "/caderno",
    }));
}

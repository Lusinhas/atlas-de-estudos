import { useEffect, useState } from "react";
import { Icon } from "~/ui/elements";
import { EmptyState } from "~/ui/page";

interface Item {
  key: string;
  title: string;
  kind: string;
  icon: string;
  url: string;
}

export function Resume() {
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

  return (
    <section
      className="sheet resume"
      aria-labelledby="resume-titulo"
      aria-busy={!items}
    >
      <header className="sheet-head">
        <h2 id="resume-titulo">Continuar estudando</h2>
      </header>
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
  const action = (
    <a className="button small" href="/caderno">
      Conhecer o caderno
    </a>
  );

  return (
    <div className="arrive">
      <EmptyState icon="notebook" title="Nenhum estudo recente" actions={action}>
        As aulas que você ler, as questões que responder e as suas anotações aparecem
        aqui para você continuar de onde parou.
      </EmptyState>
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
    .filter((row) => !row.deletedAt && row.collection !== "setting")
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

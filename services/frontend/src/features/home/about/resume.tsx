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
  const items = useNotebook(recent);

  return (
    <section
      className="sheet resume"
      aria-labelledby="resume-titulo"
      aria-busy={!items}
    >
      <header className="sheet-head">
        <h2 id="resume-titulo">Continuar estudando</h2>
      </header>
      {items ? <Recent items={items} /> : <Waiting />}
    </section>
  );
}

export function useNotebook<T>(read: () => Promise<T>) {
  const [value, setValue] = useState<T>();

  useEffect(() => {
    let active = true;
    let stop = () => {};

    void import("~/features/notebook/records").then(({ followRecords }) => {
      if (active) {
        stop = followRecords(read, setValue);
      }
    });

    return () => {
      active = false;
      stop();
    };
  }, [read]);

  return value;
}

function Recent({ items }: { items: Item[] }) {
  return items.length ? <Rows items={items} /> : <Blank />;
}

function Rows({ items }: { items: Item[] }) {
  return (
    <ul className="arrive">
      {items.map((item) => (
        <li key={item.key}>
          <a className="row-link resume-row" href={item.url} data-invert="">
            <span className="home-tile" aria-hidden="true">
              <Icon name={item.icon} size={20} />
            </span>
            <span className="resume-copy">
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
  try {
    const [{ entries }, { distinct }] = await Promise.all([
      import("~/features/notebook/records"),
      import("~/features/notebook/collection/model"),
    ]);

    return distinct(await entries())
      .filter((item) => item.url)
      .slice(0, 3)
      .map((item) => ({
        key: `${item.entry.collection}/${item.entry.recordId}`,
        title: item.title,
        kind: item.kind,
        icon: item.icon,
        url: item.url ?? "/caderno",
      }));
  } catch {
    return [];
  }
}

import { useEffect, useState } from "react";
import { rememberLayout } from "~/features/home/hint";
import { type Item, recent } from "~/features/home/recent";
import { Icon, Settle, WaitingRows } from "~/ui/elements";
import { EmptyState } from "~/ui/page";

export function Resume({ rows = 3 }: { rows?: number }) {
  const items = useNotebook(recent);
  const count = items?.length;

  useEffect(() => {
    if (count !== undefined) {
      rememberLayout({ resume: count });
    }
  }, [count]);

  return (
    <section
      className="sheet resume"
      aria-labelledby="resume-titulo"
      aria-busy={!items}
    >
      <header className="sheet-head">
        <h2 id="resume-titulo">Continuar estudando</h2>
      </header>
      <Settle state={count ?? rows}>
        {items ? <Recent items={items} /> : <Waiting rows={rows} />}
      </Settle>
    </section>
  );
}

export function useNotebook<T>(read: () => Promise<T>) {
  const [value, setValue] = useState<T>();

  useEffect(() => {
    let active = true;
    let stop = () => {};

    void import("~/features/sync/records").then(({ followRecords }) => {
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

function Waiting({ rows }: { rows: number }) {
  return rows ? (
    <WaitingRows label="Abrindo seus estudos recentes…" rows={rows} />
  ) : (
    <Blank />
  );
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

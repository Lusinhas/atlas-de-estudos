import type { Item } from "~/features/home/recent";
import { Icon, WaitingRows } from "~/ui/elements";
import { EmptyState } from "~/ui/page";

const waiting = "Abrindo seus estudos recentes…";

const blank = {
  title: "Nenhum estudo recente",
  text:
    "As aulas que você ler, as questões que responder e as suas anotações " +
    "aparecem aqui para você continuar de onde parou.",
  action: "Conhecer o caderno",
};

export function Resume({ items, rows }: { items?: Item[]; rows?: number }) {
  return (
    <section
      className="sheet resume"
      aria-labelledby="resume-titulo"
      aria-busy={!items}
    >
      <header className="sheet-head">
        <h2 id="resume-titulo">Continuar estudando</h2>
      </header>
      {items ? <Recent items={items} /> : <Waiting rows={rows} />}
    </section>
  );
}

function Waiting({ rows }: { rows?: number }) {
  if (rows) {
    return <WaitingRows label={waiting} rows={rows} />;
  }

  return rows === 0 ? <Blank /> : <Shape />;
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
  return (
    <div className="arrive">
      <EmptyState
        icon="notebook"
        title={blank.title}
        actions={
          <a className="button small" href="/caderno">
            {blank.action}
          </a>
        }
      >
        {blank.text}
      </EmptyState>
    </div>
  );
}

function Shape() {
  return (
    <div className="resume-waiting" aria-busy="true">
      <p className="visually-hidden" role="status">
        {waiting}
      </p>
      <div aria-hidden="true">
        <EmptyState
          icon="notebook"
          title={<span className="skeleton">{blank.title}</span>}
          actions={<span className="skeleton button small">{blank.action}</span>}
        >
          <span className="skeleton">{blank.text}</span>
        </EmptyState>
      </div>
    </div>
  );
}

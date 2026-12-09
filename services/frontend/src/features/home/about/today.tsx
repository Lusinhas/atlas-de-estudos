import type { Task } from "~/features/home/hint";
import type { Counts } from "~/features/home/recent";
import { Icon } from "~/ui/elements";

type Row = (typeof tasks)[number];

const tasks = [
  [
    "due",
    "calendar",
    "Revisões para hoje",
    "Retome as questões que vencem hoje.",
    "/caderno/revisao",
  ],
  [
    "mistakes",
    "flag",
    "Erros para revisar",
    "Pratique de novo o que você classificou.",
    "/caderno/erros",
  ],
] as const;

export function Today({
  counts,
  expected = [],
}: {
  counts?: Counts;
  expected?: Task[];
}) {
  const shown = tasks.filter(([key]) =>
    counts ? counts[key] > 0 : expected.includes(key),
  );

  if (!shown.length) {
    return null;
  }

  return (
    <section className="sheet today" aria-labelledby="hoje-titulo" aria-busy={!counts}>
      <header className="sheet-head">
        <h2 id="hoje-titulo">Para hoje</h2>
      </header>
      <Tasks shown={shown} counts={counts} />
    </section>
  );
}

export function due(counts: Counts) {
  return tasks.map(([key]) => key).filter((key) => counts[key] > 0);
}

function Tasks({ shown, counts }: { shown: Row[]; counts?: Counts }) {
  return (
    <ul className="today-list arrive">
      {shown.map(([key, icon, title, text, href]) => (
        <li key={key}>
          <a className="row-link today-row" href={href} data-invert="">
            <span className="home-tile" aria-hidden="true">
              <Icon name={icon} size={20} />
            </span>
            <span className="today-copy">
              <strong>{title}</strong>
              <small>{text}</small>
            </span>
            {counts ? (
              <span className="today-count">{counts[key]}</span>
            ) : (
              <span className="skeleton today-count" />
            )}
            <Icon name="arrow" size={16} />
          </a>
        </li>
      ))}
    </ul>
  );
}

import { useEffect } from "react";
import { rememberLayout, type Task } from "~/features/home/hint";
import { Icon, Settle } from "~/ui/elements";
import { useExit } from "~/ui/motion";
import { useNotebook } from "./resume";

type Counts = Record<Task, number>;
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

export function Today({ expected = [] }: { expected?: Task[] }) {
  const counts = useNotebook(pending);
  const shown = tasks.filter(([key]) =>
    counts ? counts[key] > 0 : expected.includes(key),
  );
  const signature = shown.map(([key]) => key).join(" ");
  const open = shown.length > 0;
  const { ref, mounted } = useExit<HTMLDivElement>(open);

  useEffect(() => {
    if (counts) {
      rememberLayout({ today: due(counts) });
    }
  }, [counts]);

  return (
    <div ref={ref} className="today-slot" data-open={open || undefined}>
      <div className="today-fold">
        {mounted && (
          <section
            className="sheet today"
            aria-labelledby="hoje-titulo"
            aria-busy={!counts}
          >
            <header className="sheet-head">
              <h2 id="hoje-titulo">Para hoje</h2>
            </header>
            <Settle state={signature}>
              <Tasks shown={shown} counts={counts} />
            </Settle>
          </section>
        )}
      </div>
    </div>
  );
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

function due(counts: Counts) {
  return tasks.map(([key]) => key).filter((key) => counts[key] > 0);
}

async function pending(): Promise<Counts> {
  try {
    const { summary } = await import("~/features/sync/local");

    return await summary();
  } catch {
    return { due: 0, mistakes: 0 };
  }
}

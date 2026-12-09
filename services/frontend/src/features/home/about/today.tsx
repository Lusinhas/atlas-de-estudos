import { useEffect, useState } from "react";
import { Icon, Settle, WaitingRows } from "~/ui/elements";
import { useExit } from "~/ui/motion";
import { useNotebook } from "./resume";

interface Counts {
  due: number;
  mistakes: number;
}

type Task = (typeof tasks)[number];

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

export function Today() {
  const counts = useNotebook(pending);
  const late = useLate(300);
  const shown = tasks.filter(([key]) => (counts?.[key] ?? 0) > 0);
  const open = shown.length > 0 || (!counts && late);
  const { ref, mounted } = useExit<HTMLDivElement>(open);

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
            <Settle state={counts ? shown.length : undefined}>
              {counts && shown.length ? (
                <Tasks shown={shown} counts={counts} />
              ) : (
                <WaitingRows label="Abrindo as tarefas de hoje…" rows={2} />
              )}
            </Settle>
          </section>
        )}
      </div>
    </div>
  );
}

function Tasks({ shown, counts }: { shown: Task[]; counts: Counts }) {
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
            <span className="today-count">{counts[key]}</span>
            <Icon name="arrow" size={16} />
          </a>
        </li>
      ))}
    </ul>
  );
}

function useLate(delay: number) {
  const [late, setLate] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setLate(true), delay);

    return () => clearTimeout(timer);
  }, [delay]);

  return late;
}

async function pending(): Promise<Counts> {
  try {
    const { summary } = await import("~/features/sync/local");

    return await summary();
  } catch {
    return { due: 0, mistakes: 0 };
  }
}

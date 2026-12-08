import { useEffect, useState } from "react";
import { Icon } from "~/ui/elements";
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
  const { ref, mounted, closing } = useExit<HTMLElement>(open);

  if (!mounted) {
    return null;
  }

  return (
    <section
      ref={ref}
      className="sheet today arrive"
      aria-labelledby="hoje-titulo"
      aria-busy={!counts}
      data-closing={closing || undefined}
    >
      <header className="sheet-head">
        <h2 id="hoje-titulo">Para hoje</h2>
      </header>
      {counts && shown.length ? <Tasks shown={shown} counts={counts} /> : <Waiting />}
    </section>
  );
}

function Tasks({ shown, counts }: { shown: Task[]; counts: Counts }) {
  return (
    <ul className="today-list arrive">
      {shown.map(([key, icon, title, text, href]) => (
        <li key={key}>
          <a className="row-link today-row" href={href} data-invert="">
            <span className="today-tile" aria-hidden="true">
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

function Waiting() {
  return (
    <div className="today-wait">
      <p className="visually-hidden" role="status">
        Carregando…
      </p>
      <span className="skeleton" aria-hidden="true" />
      <span className="skeleton" aria-hidden="true" />
    </div>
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
    const { summary } = await import("~/features/notebook/local");

    return await summary();
  } catch {
    return { due: 0, mistakes: 0 };
  }
}

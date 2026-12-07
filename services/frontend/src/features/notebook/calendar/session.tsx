import { useState } from "react";
import type { Step } from "~/features/notebook/local";
import { AtlasIcon } from "~/ui/elements";
import { day } from "./stage";

type Props = { due: Step[]; refresh: () => Promise<void> };

export function Session({ due, refresh }: Props) {
  const [status, setStatus] = useState<"ready" | "pending" | "done">("ready");
  const pending = status === "pending";

  async function consult() {
    setStatus("pending");
    await refresh();
    setStatus("done");
  }

  return (
    <section className="window nb-session" aria-labelledby="nb-session-title">
      <div className="window-title" aria-hidden="true">
        <AtlasIcon name="clock" size={14} />
        Sessão de hoje
      </div>
      <div className="window-body nb-session-body">
        <div className="nb-session-copy">
          <h2 id="nb-session-title">Praticar o que está na hora</h2>
          <p role="status">{message(status === "done", due.length)}</p>
        </div>
        <button
          type="button"
          className="button primary"
          disabled={pending}
          aria-busy={pending}
          onClick={consult}
        >
          <AtlasIcon name="history" size={16} />
          {pending ? "Consultando revisões…" : "Consultar revisões de hoje"}
        </button>
        {status === "done" && due.length > 0 && (
          <ul className="list nb-due">
            {due.map((step) => (
              <li className="list-row" key={step.id}>
                <span className="nb-due-copy">
                  <strong>{step.title}</strong>
                  <time dateTime={step.due}>Prevista para {day(step.due)}</time>
                </span>
                <a
                  className="button small"
                  href={`/questoes/${encodeURIComponent(step.id)}`}
                >
                  Abrir questão de revisão
                  <AtlasIcon name="arrow" size={16} />
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

function message(queried: boolean, count: number) {
  if (!queried) {
    return "Cada sessão traz até três questões diferentes das já apresentadas.";
  }

  if (!count) {
    return "Nenhuma revisão vence hoje.";
  }

  return count === 1 ? "Uma revisão vence hoje." : `${count} revisões vencem hoje.`;
}

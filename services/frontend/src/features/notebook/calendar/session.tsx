import { useState } from "react";
import { Box } from "~/features/notebook/layout";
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
    <Box
      id="nb-session-title"
      title="Praticar o que está na hora"
      className="nb-session"
      meta={<p aria-hidden="true">Sessão de hoje</p>}
    >
      <div className="nb-session-body">
        <p role="status">{message(status === "done", due.length)}</p>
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
      </div>
      {status === "done" && due.length > 0 && <Due due={due} />}
    </Box>
  );
}

function Due({ due }: { due: Step[] }) {
  return (
    <ol className="nb-rows nb-due">
      {due.map((step, index) => (
        <li className="nb-due-row" key={step.id}>
          <span className="nb-index" aria-hidden="true">
            {index + 1}
          </span>
          <span className="nb-due-copy">
            <strong>{step.title}</strong>
            <time className="nb-meta" dateTime={step.due}>
              Prevista para {day(step.due)}
            </time>
          </span>
          <a className="nb-open" href={`/questoes/${encodeURIComponent(step.id)}`}>
            Abrir questão de revisão
            <AtlasIcon name="arrow" size={16} />
          </a>
        </li>
      ))}
    </ol>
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

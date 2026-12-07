import { useId, useState } from "react";
import { request, useAction } from "~/features/editor/session";
import { Icon, Toast, usePress } from "~/ui/elements";
import { Imports } from "./imports";

interface Part {
  url: string;
  filename: string;
  count?: number;
}

const records = (count: number) => `${count} ${count === 1 ? "registro" : "registros"}`;

export function Transfer({ token }: { token: string }) {
  return (
    <div className="board-stack">
      <Imports token={token} />
      <Exports token={token} />
    </div>
  );
}

function Exports({ token }: { token: string }) {
  const [parts, setParts] = useState<Part[]>([]);
  const [expanded, setExpanded] = useState(false);
  const panel = useId();
  const control = usePress<HTMLButtonElement>(true);
  const action = useAction("info");

  function toggle() {
    if (expanded) {
      setExpanded(false);
      return;
    }

    action.run(async () => {
      const plan = await request("export/plan", "GET", token);
      setParts(plan.parts);
      setExpanded(plan.parts.length > 0);

      return plan.parts.length ? undefined : "Nenhum volume disponível.";
    });
  }

  return (
    <section className="board" aria-labelledby={`${panel}-title`}>
      <header className="board-head">
        <h2 id={`${panel}-title`}>Exportar acervo</h2>
        <p>Volumes TAR.GZ numerados</p>
      </header>
      <p className="board-row identity-lead">
        Prepare volumes numerados e baixe-os na ordem indicada para restaurar.
      </p>
      <div className="board-row row-actions">
        <button
          ref={control}
          type="button"
          className="button primary"
          data-press
          disabled={action.pending}
          aria-expanded={expanded}
          aria-controls={panel}
          onClick={toggle}
        >
          <span className="editor-transfer-label">
            <span aria-hidden={action.pending}>
              {expanded ? "Ocultar volumes" : "Preparar exportação"}
            </span>
            <span aria-hidden={!action.pending}>Consultando volumes…</span>
          </span>
        </button>
      </div>
      <div
        className="editor-transfer-results"
        id={panel}
        inert={!expanded}
        data-expanded={expanded || undefined}
      >
        <div>{parts.length > 0 && <Volumes parts={parts} />}</div>
      </div>
      <Toast {...action.notice} />
    </section>
  );
}

function Volumes({ parts }: { parts: Part[] }) {
  return (
    <ol className="editor-transfer-volumes" aria-label="Volumes do acervo">
      {parts.map((part) => (
        <li key={part.url}>
          <a className="editor-volume" href={part.url} download={part.filename}>
            <Icon name="download" size={16} />
            <span>{part.filename}</span>
            {part.count != null && <small>{records(part.count)}</small>}
          </a>
        </li>
      ))}
    </ol>
  );
}

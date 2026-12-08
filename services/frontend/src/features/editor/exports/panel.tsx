import { useId, useState } from "react";
import { request, useAction } from "~/features/editor/session";
import { ContentSection } from "~/features/identity/settings";
import { Icon, Toast, usePress } from "~/ui/elements";
import { SettingRow } from "~/ui/settings";

interface Part {
  url: string;
  filename: string;
  count?: number;
}

const records = (count: number) => `${count} ${count === 1 ? "registro" : "registros"}`;
const order = "Lista os volumes na ordem em que a outra instalação deve importá-los.";

export function Exports({ token }: { token: string }) {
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
    <ContentSection
      rows
      title="Exportar acervo"
      anchor="exportar"
      description="Prepare os volumes numerados e baixe-os na ordem indicada para restaurar o acervo em outra instalação."
    >
      <SettingRow id="exportar-plano" title="Plano de exportação" description={order}>
        <button
          ref={control}
          type="button"
          className="button"
          data-press
          data-busy={action.pending || undefined}
          aria-disabled={action.pending || undefined}
          aria-expanded={expanded}
          aria-controls={panel}
          onClick={toggle}
        >
          <Icon name="download" size={16} />
          <span className="swap">
            <span data-hidden={action.pending || expanded || undefined}>
              Preparar exportação
            </span>
            <span data-hidden={action.pending || !expanded || undefined}>
              Ocultar volumes
            </span>
            <span data-hidden={action.pending ? undefined : ""}>Preparando…</span>
          </span>
        </button>
      </SettingRow>
      <div
        className="editor-transfer-results"
        id={panel}
        inert={!expanded}
        data-expanded={expanded || undefined}
      >
        <div>{parts.length > 0 && <Volumes parts={parts} />}</div>
      </div>
      <Toast {...action.notice} />
    </ContentSection>
  );
}

function Volumes({ parts }: { parts: Part[] }) {
  return (
    <ol className="editor-volumes" aria-label="Volumes do acervo">
      {parts.map((part, index) => (
        <li key={part.url}>
          <a
            className="row-link"
            data-invert=""
            href={part.url}
            download={part.filename}
          >
            <span className="editor-volume-order">{index + 1}</span>
            <span className="editor-volume-copy">
              <strong>{part.filename}</strong>
              {part.count != null && <small>{records(part.count)}</small>}
            </span>
            <Icon name="download" size={16} />
          </a>
        </li>
      ))}
    </ol>
  );
}

import { type ArchivePlan, planArchive } from "@atlas/authoring";
import { useEffect, useId, useRef, useState } from "react";
import { BusyLabel, Button, Icon } from "@/ui";
import { usePanelMotion } from "@/ui/motion";
import { useVolumeTask } from "../progress";
import { Volumes } from "./volumes";

export function ExportPanel() {
  const [plan, setPlan] = useState<ArchivePlan>();
  const [generation, refresh] = useState(0);
  const [expanded, expand] = useState(true);
  const id = useId();
  const toggle = useRef<HTMLButtonElement>(null);
  const restore = useRef(false);
  const task = useVolumeTask();
  const frame = useRef<HTMLElement>(null);
  const body = useRef<HTMLDivElement>(null);
  usePanelMotion(frame, body, true, 280);

  useEffect(() => {
    if (generation > 0 && restore.current && document.activeElement === document.body) {
      toggle.current?.focus({ preventScroll: true });
    }

    restore.current = false;
  }, [generation]);

  async function prepare(signal: AbortSignal) {
    const next = await planArchive({ signal });
    signal.throwIfAborted();
    setPlan(next);
    refresh((version) => version + 1);
  }

  function load() {
    restore.current = frame.current?.contains(document.activeElement) ?? false;
    void task.run(prepare);
  }

  return (
    <section className="archiveExport" ref={frame}>
      <div className="exportSurface" ref={body}>
        <h2>
          <Icon name="notebook" />
          Exportar acervo
        </h2>
        {plan?.parts.length ? (
          <>
            <button
              ref={toggle}
              type="button"
              className="button light compact"
              aria-expanded={expanded}
              aria-controls={id}
              onClick={() => expand(!expanded)}
            >
              {expanded ? "Recolher volumes" : "Mostrar volumes"}{" "}
              <Icon name="chevron" size={15} />
            </button>
            <div id={id} className="exportRegion" hidden={!expanded} inert={!expanded}>
              <Volumes
                key={generation}
                plan={plan}
                reload={load}
                preparing={task.busy}
              />
            </div>
          </>
        ) : (
          <>
            <p>
              {plan
                ? "Não há conteúdo disponível para exportar."
                : "Consulte os volumes do acervo para baixá-los em ordem."}
            </p>
            <Button disabled={task.busy} onClick={load}>
              <BusyLabel
                busy={task.busy}
                working="Consultando volumes…"
                idle="Preparar exportação"
              />
            </Button>
          </>
        )}
        {task.message && <p role="status">{task.message}</p>}
      </div>
    </section>
  );
}

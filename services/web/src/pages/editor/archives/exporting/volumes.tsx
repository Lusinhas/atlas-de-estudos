import type { ArchivePlan } from "@atlas/authoring";
import { useMemo, useState } from "react";
import { BusyLabel, Button } from "@/ui";
import { BatchPicker, volumeBatches } from "../batches";
import { FolderDownload } from "../files";
import { progressFor, sizeLabel, useVolumeTask } from "../progress";
import { IndividualVolume } from "./individual";

export function Volumes({
  plan,
  reload,
  preparing,
}: {
  plan: ArchivePlan;
  reload: () => void;
  preparing: boolean;
}) {
  const [progress] = useState(() => progressFor(plan.revision));
  const [selected, select] = useState(() => Math.max(0, next()));
  const [individual, setIndividual] = useState(plan.parts.length === 1);
  const [, refresh] = useState(0);
  const task = useVolumeTask();
  const groups = useMemo(() => volumeBatches(plan.parts), [plan.parts]);
  const completed = progress.confirmed;

  function next() {
    const done = progress.confirmed;

    return plan.parts.findIndex((part) => !done.has(part.number));
  }

  function confirm(numbers: number[]) {
    progress.confirmAll(numbers);
    refresh((revision) => revision + 1);
    task.setMessage(numbers.length === 1 ? "Parte confirmada." : "Lote confirmado.");
    const position = next();

    if (position >= 0) {
      select(position);
    }
  }

  return (
    <div className="volumePanel">
      <p>
        {plan.parts.length} {plan.parts.length === 1 ? "volume" : "volumes"} ·{" "}
        {sizeLabel(plan.parts.reduce((total, part) => total + part.bytes, 0))} antes da
        compactação
      </p>
      <label className="volumeProgress">
        <span>
          {completed.size} de {plan.parts.length} partes salvas ou confirmadas
        </span>
        <progress value={completed.size} max={plan.parts.length} />
      </label>
      <FolderDownload
        plan={plan}
        progress={progress}
        select={select}
        task={task}
        refresh={() => refresh((value) => value + 1)}
      />
      <fieldset
        className="downloadFormat"
        disabled={task.busy || task.stale || preparing}
      >
        <legend>Formato de download</legend>
        {plan.parts.length > 1 && (
          <label className="field">
            Forma de baixar
            <select
              value={individual ? "part" : "batch"}
              onChange={(event) => {
                setIndividual(event.currentTarget.value === "part");
                task.setMessage("");
              }}
            >
              <option value="batch">Lotes de volumes</option>
              <option value="part">Volume individual</option>
            </select>
          </label>
        )}
        {individual ? (
          <IndividualVolume {...{ plan, selected, select, completed, task, confirm }} />
        ) : (
          <BatchPicker {...{ groups, completed, task, confirm }} />
        )}
      </fieldset>
      {task.busy && (
        <Button variant="light" onClick={task.stop}>
          Interromper
        </Button>
      )}
      {task.stale && (
        <Button disabled={preparing} onClick={reload}>
          <BusyLabel
            busy={preparing}
            working="Consultando…"
            idle="Consultar novo plano"
          />
        </Button>
      )}
      <p className="volumeStatus" role="status">
        {task.message}
      </p>
    </div>
  );
}

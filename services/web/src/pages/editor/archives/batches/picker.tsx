import type { ArchivePart } from "@atlas/authoring";
import { useMemo, useState } from "react";
import { PreparedDownload } from "../controls";
import type { VolumeTask } from "../progress";
import { BatchDownload } from "./build";

type BatchProps = {
  groups: ArchivePart[][];
  completed: Set<number>;
  task: VolumeTask;
  confirm: (numbers: number[]) => void;
};

export function BatchPicker({ groups, completed, task, confirm }: BatchProps) {
  const pending = (done: Set<number>) =>
    groups.findIndex((group) => group.some((part) => !done.has(part.number)));
  const [selected, select] = useState(() => Math.max(0, pending(completed)));
  const parts = groups[selected];
  const download = useMemo(() => new BatchDownload(parts ?? []), [parts]);
  const first = parts?.[0];
  const last = parts?.at(-1);

  if (!parts || !first || !last) {
    return null;
  }

  const number = selected + 1;
  const name = `atlas-lote-${String(number).padStart(3, "0")}-partes-${first.number}-${last.number}.tar`;
  const prepare = (signal: AbortSignal) =>
    download.prepare(signal, (part, index) => {
      task.setMessage(
        `Preparando lote ${number}: parte ${part.number} (${index} de ${parts.length}).`,
      );
    });

  function saved() {
    const numbers = groups[selected]?.map((part) => part.number) ?? [];
    confirm(numbers);
    const next = pending(new Set([...completed, ...numbers]));

    if (next >= 0) {
      select(next);
    }
  }

  return (
    <>
      <label className="field">
        Lote para download
        <select
          value={selected}
          onChange={(event) => {
            select(Number(event.currentTarget.value));
            task.setMessage("");
          }}
          disabled={task.busy || task.stale}
        >
          {groups.map((group, index) => (
            <option value={index} key={group[0]?.number}>
              Lote {index + 1} de {groups.length} · partes {group[0]?.number}–
              {group.at(-1)?.number}
              {group.every((part) => completed.has(part.number)) ? " · salvo" : ""}
            </option>
          ))}
        </select>
      </label>
      <p className="volumeDetails">
        Cada lote reúne volumes em um TAR de até 32 MiB. Extraia os arquivos .tar.gz de
        cada lote antes de importá-los no Atlas.
      </p>
      <PreparedDownload
        key={name}
        task={task}
        filename={name}
        title={`lote ${number}`}
        confirmation="Confirmar lote salvo"
        create={prepare}
        confirm={saved}
      />
    </>
  );
}

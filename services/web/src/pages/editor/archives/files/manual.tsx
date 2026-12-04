import { type ArchivePart, downloadPart } from "@atlas/authoring";
import { PreparedDownload } from "../controls";
import type { VolumeTask } from "../progress";
import { verifiedFile } from "./body";

export function ManualDownload({
  part,
  task,
  confirm,
}: {
  part: ArchivePart;
  task: VolumeTask;
  confirm: () => void;
}) {
  async function prepare(signal: AbortSignal) {
    task.setMessage(`Preparando parte ${part.number}…`);
    const response = await downloadPart(part, { signal });

    return verifiedFile(response, part.bytes);
  }

  return (
    <PreparedDownload
      task={task}
      filename={part.filename}
      title={`parte ${part.number}`}
      confirmation="Confirmar parte salva"
      create={prepare}
      confirm={confirm}
    />
  );
}

import type { ArchivePlan } from "@atlas/authoring";
import { Button } from "@/ui";
import type { VolumeProgress, VolumeTask } from "../progress";
import { directoryPicker, saveVolume, volumeFolder } from "./writer";

export function FolderDownload({
  plan,
  progress,
  task,
  refresh,
  select,
}: {
  plan: ArchivePlan;
  progress: VolumeProgress;
  task: VolumeTask;
  refresh: () => void;
  select: (position: number) => void;
}) {
  const pick = directoryPicker();

  if (!pick) {
    return null;
  }

  async function save(signal: AbortSignal) {
    if (!pick) {
      return;
    }

    const parent = await pick({ mode: "readwrite", id: "atlas-export" });
    const directory = await volumeFolder(parent, plan.revision);

    for (const [index, part] of plan.parts.entries()) {
      signal.throwIfAborted();
      select(index);
      task.setMessage(
        `Salvando parte ${part.number} de ${plan.parts.length} na pasta…`,
      );
      await saveVolume(directory, part, progress, signal);
      refresh();
    }

    task.setMessage(`Todas as partes foram salvas na pasta ${directory.name}.`);
  }

  return (
    <div className="folderChoice">
      <Button disabled={task.busy || task.stale} onClick={() => void task.run(save)}>
        Salvar todas em uma pasta
      </Button>
      <p>Para retomar, selecione a mesma pasta. O Atlas confere as partes já salvas.</p>
    </div>
  );
}

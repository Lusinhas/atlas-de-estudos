import type { ArchivePlan } from "@atlas/authoring";
import { ManualDownload } from "../files";
import type { VolumeTask } from "../progress";
import { VolumeChoice } from "./choice";

export function IndividualVolume({
  plan,
  selected,
  select,
  completed,
  task,
  confirm,
}: {
  plan: ArchivePlan;
  selected: number;
  select: (index: number) => void;
  completed: Set<number>;
  task: VolumeTask;
  confirm: (numbers: number[]) => void;
}) {
  const part = plan.parts[selected];

  if (!part) {
    return null;
  }

  return (
    <>
      <VolumeChoice
        plan={plan}
        selected={selected}
        completed={completed}
        disabled={task.busy || task.stale}
        select={(index) => {
          select(index);
          task.setMessage("");
        }}
      />
      <ManualDownload
        key={part.number}
        part={part}
        task={task}
        confirm={() => confirm([part.number])}
      />
    </>
  );
}

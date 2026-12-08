import { useState } from "react";
import { update } from "~/features/notebook/local";
import { useTask } from "~/features/notebook/shared";
import type { RecordItem } from "./model";

export function useRemoval(owner: string) {
  const [request, setRequest] = useState<RecordItem>();
  const [leaving, setLeaving] = useState<RecordItem>();
  const task = useTask();

  async function remove({ entry, twins }: RecordItem) {
    let removed = false;
    await task.run(async () => {
      for (const { collection, recordId } of [...twins, entry]) {
        await update(collection, recordId, () => null, { owner });
      }

      removed = true;
    });

    return removed;
  }

  function ask(item: RecordItem) {
    task.notice.dismiss();
    setRequest(item);
  }

  function settle(confirmed: boolean) {
    setLeaving(confirmed ? request : undefined);
    setRequest(undefined);
  }

  return {
    request,
    leaving,
    task,
    ask,
    remove,
    settle,
    left: () => setLeaving(undefined),
  };
}

import { useEffect, useState } from "react";
import { followRecords, listRecords, setComplete } from "~/features/notebook/local";
import { useMember } from "~/features/study/progress";
import type { Stage } from "./outline";

const empty = new Set<string>();

export function useCourseProgress(stages: Stage[], path: string) {
  const member = useMember();
  const [done, setDone] = useState<Set<string>>();
  const [error, setError] = useState("");
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    if (!member) {
      setDone(new Set());
      return;
    }

    const ids = new Set(
      stages.flatMap((stage) => stage.items?.map((item) => item.id) ?? []),
    );
    setDone(undefined);

    return followRecords(
      () => finished(ids),
      (next) => {
        setDone(next ?? new Set());
        setUnavailable(next === null);
      },
    );
  }, [stages, member]);

  async function toggle(id: string, title: string, activity: string) {
    setError("");

    if (!member || !done) {
      return false;
    }

    try {
      await setComplete("training", id, !done.has(id), title, path, { activity });
      return true;
    } catch {
      setError("Não foi possível salvar o progresso.");
      return false;
    }
  }

  return {
    done: done ?? empty,
    member,
    loading: !!member && !done,
    error,
    unavailable,
    toggle,
    dismissError: () => setError(""),
  };
}

async function finished(ids: Set<string>) {
  try {
    const rows = await listRecords("progress");
    const keys = rows
      .filter((row) => row.value.completed !== false)
      .map((row) => String(row.value.trainingId ?? row.id.replace(/^training:/, "")))
      .filter((key) => ids.has(key));

    return new Set(keys);
  } catch {
    return null;
  }
}

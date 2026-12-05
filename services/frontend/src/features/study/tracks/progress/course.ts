import { useEffect, useState } from "react";
import { listRecords, setComplete } from "~/features/notebook/local";
import type { Activity, Stage } from "~/features/study/tracks/stages";
import { target } from "~/features/study/tracks/stages/activity";

export function useCourseProgress(stages: Stage[], path: string) {
  const [done, setDone] = useState<string[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const ids = new Set(
      stages.flatMap((stage) => stage.items?.map((item) => item.id) ?? []),
    );
    const refresh = async () => {
      const rows = await listRecords("progress");
      const selected = rows
        .filter((row) => row.value.completed !== false)
        .map((row) => String(row.value.trainingId ?? row.id.replace(/^training:/, "")))
        .filter((key) => ids.has(key));

      if (active) {
        setDone(selected);
      }
    };
    const check = () => {
      void refresh().catch(() => setError("O progresso não pôde ser carregado."));
    };
    check();
    window.addEventListener("atlas-notebook", check);

    return () => {
      active = false;
      window.removeEventListener("atlas-notebook", check);
    };
  }, [stages]);

  async function toggle(item: Activity) {
    try {
      await setComplete(
        "training",
        item.id,
        !done.includes(item.id),
        target(item).title,
        path,
      );
    } catch {
      setError("Não foi possível salvar o progresso.");
    }
  }

  return { done, error, toggle };
}

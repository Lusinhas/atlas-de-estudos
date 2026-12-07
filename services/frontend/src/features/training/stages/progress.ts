import { useEffect, useState } from "react";
import { listRecords, setComplete } from "~/features/notebook/local";
import { useMember } from "~/features/study/progress";
import type { Stage } from "./outline";

export function useCourseProgress(stages: Stage[], path: string) {
  const member = useMember();
  const [done, setDone] = useState(() => new Set<string>());
  const [error, setError] = useState("");
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    if (!member) {
      setDone(new Set());
      return;
    }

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
        setDone(new Set(selected));
        setUnavailable(false);
      }
    };
    const check = () => {
      void refresh().catch(() => {
        if (active) {
          setUnavailable(true);
        }
      });
    };
    check();
    window.addEventListener("atlas-notebook", check);

    return () => {
      active = false;
      window.removeEventListener("atlas-notebook", check);
    };
  }, [stages, member]);

  async function toggle(id: string, title: string) {
    setError("");

    if (!member) {
      return false;
    }

    try {
      await setComplete("training", id, !done.has(id), title, path);
      return true;
    } catch {
      setError("Não foi possível salvar o progresso.");
      return false;
    }
  }

  return {
    done,
    member,
    error,
    unavailable,
    toggle,
    dismissError: () => setError(""),
  };
}

import type { TrainingTrackDetailDto } from "@atlas/core";
import { useState } from "react";
import { useSearchParams } from "react-router";

import { route } from "@/application/data";
import { object, useRecord, writeEntry } from "@/application/data/notebook";

export function useProgress({ track, stages }: TrainingTrackDetailDto) {
  const [query] = useSearchParams();
  const entry = useRecord("training", track.slug);
  const stored = object(entry?.value);
  const available = new Set(
    stages.flatMap((stage) => stage.items.map((item) => item.id)),
  );
  const finished = new Set(
    Array.isArray(stored.completedItems)
      ? stored.completedItems.filter(
          (id): id is string => typeof id === "string" && available.has(id),
        )
      : [],
  );
  const stage =
    stages.find((item) => item.slug === query.get("etapa")) ??
    stages.find((item) => item.items.some((action) => !finished.has(action.id))) ??
    stages[0];
  const [feedback, setFeedback] = useState("");
  const [busy, setBusy] = useState(false);
  const href = route("treinos", track.slug);
  const stagePath = (slug: string) => `${href}?${new URLSearchParams({ etapa: slug })}`;

  async function update(id: string) {
    setBusy(true);
    const next = new Set(finished);

    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }

    const completedStages = stages
      .filter(
        (item) =>
          item.items.length && item.items.every((action) => next.has(action.id)),
      )
      .map((item) => item.slug);

    try {
      await writeEntry({
        collection: "training",
        recordId: track.slug,
        value: {
          title: track.title,
          href,
          completedItems: [...next],
          completedStages,
          completedAt:
            completedStages.length === stages.length ? new Date().toISOString() : null,
        },
      });
      setFeedback("Progresso salvo no caderno.");
    } catch {
      setFeedback("Não foi possível salvar a etapa.");
    } finally {
      setBusy(false);
    }
  }

  return { finished, total: available.size, stage, busy, feedback, stagePath, update };
}

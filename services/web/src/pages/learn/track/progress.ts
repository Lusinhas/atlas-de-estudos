import type { TrainingTrackDetailDto } from "@atlas/core";
import { EntryConflict, readRevision, refresh } from "@atlas/notebook";
import { useSearchParams } from "react-router";

import { route } from "@/data";
import { useOperation } from "@/data/controls";
import { object, useRecord, writeEntry } from "@/data/notebook";

export function useProgress(data: TrainingTrackDetailDto) {
  const { track, stages } = data;
  const [query] = useSearchParams();
  const entry = useRecord("training", track.slug);
  const available = new Set(
    stages.flatMap((stage) => stage.items.map((item) => item.id)),
  );
  const finished = completedItems(entry?.value, available);
  const stage =
    stages.find((item) => item.slug === query.get("etapa")) ??
    stages.find((item) => item.items.some((action) => !finished.has(action.id))) ??
    stages[0];
  const { busy, message: feedback, run } = useOperation();
  const href = route("treinos", track.slug);
  const stagePath = (slug: string) => `${href}?${new URLSearchParams({ etapa: slug })}`;

  async function update(id: string) {
    if (!available.has(id)) {
      return;
    }

    const done = !finished.has(id);

    await run(async () => {
      try {
        const revision = await readRevision("training", track.slug);
        const next = completedItems(revision.entry?.value, available);

        if (next.has(id) === done) {
          await refresh();

          return;
        }

        if (done) {
          next.add(id);
        } else {
          next.delete(id);
        }

        await writeEntry(
          {
            collection: "training",
            recordId: track.slug,
            value: progress(next, data, href),
          },
          revision.token,
        );
      } catch (error) {
        if (error instanceof EntryConflict) {
          await refresh().catch(() => {});
          throw new Error(
            "O progresso mudou no caderno. Confira a atividade e tente novamente.",
          );
        }

        throw new Error("Não foi possível salvar a etapa.");
      }
    }, "Progresso salvo no caderno.");
  }

  return { finished, total: available.size, stage, busy, feedback, stagePath, update };
}

function completedItems(value: unknown, available: Set<string>) {
  const { completedItems: ids } = object(value);

  return new Set(
    Array.isArray(ids)
      ? ids.filter((id): id is string => typeof id === "string" && available.has(id))
      : [],
  );
}

function progress(items: Set<string>, data: TrainingTrackDetailDto, href: string) {
  const { stages, track } = data;
  const completedStages = stages
    .filter(
      ({ items: actions }) =>
        actions.length && actions.every(({ id }) => items.has(id)),
    )
    .map((stage) => stage.slug);

  return {
    title: track.title,
    href,
    completedItems: [...items],
    completedStages,
    completedAt:
      completedStages.length === stages.length ? new Date().toISOString() : null,
  };
}

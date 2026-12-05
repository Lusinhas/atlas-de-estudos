import { assessmentResultDtoSchema } from "@atlas/core";
import { identifier, object, type StudyStore } from "../../shared";
import type { completions } from "../selection/completion";
import type { Checkpoint } from "./probability";

export async function legacyCycle(
  store: StudyStore,
  course: string,
  rows: ReturnType<typeof completions>,
): Promise<Checkpoint | null> {
  const receipts = await store.rows("setting", "surprise-proof:");
  let latest: Checkpoint | null = null;

  for (const receipt of receipts) {
    const data = object(receipt.value);
    const id = receipt.recordId.slice("surprise-proof:".length);

    if (
      data.course !== course ||
      typeof data.verifiedAt !== "string" ||
      !identifier(id)
    ) {
      continue;
    }

    const time = Date.parse(data.verifiedAt);
    const proof = assessmentResultDtoSchema.safeParse(data);

    if (time > (latest?.startedAt ?? 0) && proof.success && proof.data.passed) {
      latest = { id, startedAt: time, known: new Set([proof.data.lessonId]) };
    }
  }

  if (!latest) {
    return null;
  }

  const key = `prior:${course}`;
  const saved = object(await store.get(key));
  const previous = Array.isArray(saved.known) ? saved.known : [];

  for (const alias of previous) {
    if (typeof alias === "string") {
      latest.known.add(alias);
    }
  }

  for (const row of rows) {
    if (row.scoped && Date.parse(row.completedAt) <= latest.startedAt) {
      latest.known.add(row.slug);

      if (row.id) {
        latest.known.add(row.id);
      }
    }
  }

  if (saved.id !== latest.id || previous.length !== latest.known.size) {
    await store.put(key, { id: latest.id, known: [...latest.known].sort() });
  }

  return latest;
}

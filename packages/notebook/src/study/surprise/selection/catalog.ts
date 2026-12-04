import { lessonPublicSlug } from "@atlas/core";
import { identifier, object, shuffled, studyRequest } from "../../shared";
import type { SurpriseChallenge } from "../model";
import type { completions } from "./completion";

export async function candidates(
  course: string,
  records: ReturnType<typeof completions>,
  signal?: AbortSignal,
) {
  const data = await studyRequest(
    `treinos-surpresa/${encodeURIComponent(course)}`,
    signal,
  );

  if (data === null) {
    return [];
  }

  const items = object(data).items;

  if (!Array.isArray(items)) {
    throw new Error("Catálogo de treino inválido.");
  }

  type Candidate = Pick<SurpriseChallenge, "lessonId" | "title" | "completion">;
  const candidates = new Map<string, Candidate>();

  for (const item of items) {
    const { lessonId, title, slug } = object(item);

    if (!identifier(lessonId) || typeof title !== "string") {
      throw new Error("Aula inválida no catálogo de treino.");
    }

    const publicSlug = typeof slug === "string" ? lessonPublicSlug(slug, course) : "";
    const matched = records.find((row) =>
      row.id ? row.id === lessonId : row.slug === publicSlug,
    );

    if (matched) {
      const completion = {
        course,
        lessonId,
        slug: publicSlug,
        at: matched.completedAt,
      };
      candidates.set(lessonId, { lessonId, title, completion });
    }
  }

  return shuffled([...candidates.values()]);
}

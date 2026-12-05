import { lessonPublicSlug } from "@atlas/core";
import { type NotebookEntry, publicEntry } from "../../../local";
import { identifier, object, type StudyStore } from "../../shared";
import type { SurpriseChallenge } from "../model";

type Progress = Pick<NotebookEntry, "collection" | "recordId" | "value">;

export async function completedLessons(store: StudyStore, course: string) {
  const rows = await store.rows("progress", "lesson:");

  return completions(rows.map(publicEntry), course);
}

export function completions(entries: readonly Progress[], course: string) {
  return entries.flatMap((row) => {
    const { completedAt, completed, lessonId, courseSlug, href } = object(row.value);

    if (
      row.collection !== "progress" ||
      completed === false ||
      typeof completedAt !== "string" ||
      !Number.isFinite(Date.parse(completedAt)) ||
      (courseSlug !== undefined && courseSlug !== course) ||
      (lessonId !== undefined && !identifier(lessonId))
    ) {
      return [];
    }

    const record = row.recordId;
    const id = lessonId ?? (identifier(record) ? record : undefined);
    const slug = lessonPublicSlug(record, course);
    const qualified = record.replace(/^(?:sub|unidade|estrategias|ampliacao)--/, "");
    const route = typeof href === "string" ? reading(href, course) : null;

    if (
      (href !== undefined && !route) ||
      (qualified.includes("--") && !qualified.startsWith(`${course}--`)) ||
      (route && !identifier(record) && lessonPublicSlug(route, course) !== slug) ||
      (identifier(record) && record !== id)
    ) {
      return [];
    }

    const scoped =
      courseSlug === course || !!route || qualified.startsWith(`${course}--`);

    if (!scoped && !id) {
      return [];
    }

    return [
      {
        id,
        slug: route ? lessonPublicSlug(route, course) : slug,
        completedAt,
        scoped,
      },
    ];
  });
}

function reading(href: string, course: string) {
  const path = href.split(/[?#]/, 1)[0]?.replace(/\/$/, "");
  const [, section, subject, slug, ...rest] = (path ?? "").split("/");
  const valid =
    (section === "aulas" && subject === course) ||
    (section === "treinos" &&
      subject === "estrategias" &&
      course === "estrategias-de-prova");

  return path?.startsWith("/") && valid && !rest.length && slug ? slug : null;
}

export function eligible(
  records: ReturnType<typeof completions>,
  course: string,
  active: Pick<SurpriseChallenge, "lessonId" | "completion">,
) {
  const evidence = active.completion;

  return records.some((row) => {
    if (evidence === undefined) {
      return row.scoped && row.id === active.lessonId;
    }

    return (
      evidence?.course === course &&
      evidence.lessonId === active.lessonId &&
      evidence.at === row.completedAt &&
      (row.id ? row.id === active.lessonId : row.slug === evidence.slug)
    );
  });
}

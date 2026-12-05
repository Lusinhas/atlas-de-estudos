import { record, rows, slug, text } from "~/appearance/parity/catalog/fields";

export function published(data: unknown, area: string) {
  const courses = rows(record(record(data).facets).courses);
  const course = courses.find(
    (entry) =>
      entry.area === area &&
      typeof entry.count === "number" &&
      entry.count > 0 &&
      typeof entry.stageCount === "number" &&
      entry.stageCount > 0,
  );

  if (!course) {
    throw new Error(`Nenhum curso com etapas e aulas publicadas na área ${area}.`);
  }

  return slug(course.slug, `o curso da área ${area}`);
}

export function outline(data: unknown, area: string, courseSlug: string) {
  const { course, stages } = record(data);
  const identity = record(course);
  const list = rows(stages);
  const index = list.findIndex((stage) => rows(stage.lessons).length > 0);

  if (identity.slug !== courseSlug || identity.area !== area) {
    throw new Error(
      `O curso ${courseSlug} não corresponde à área ${area} do catálogo.`,
    );
  }

  if (index < 0) {
    throw new Error(`O curso ${courseSlug} não possui etapas com aulas publicadas.`);
  }

  const stage = list[index];
  const lesson = rows(stage.lessons)[0];
  if (lesson.courseSlug !== courseSlug) {
    throw new Error(`A primeira aula da etapa não pertence ao curso ${courseSlug}.`);
  }

  return {
    title: text(identity.title, `o título do curso ${courseSlug}`),
    stage: text(stage.title, `o título da etapa do curso ${courseSlug}`),
    index,
    lesson: slug(lesson.urlSlug, `a primeira aula de ${courseSlug}`),
  };
}

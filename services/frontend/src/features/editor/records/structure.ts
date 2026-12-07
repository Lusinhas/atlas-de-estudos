import { iconSummary } from "~/features/editor/icons";
import type { Row, Tag } from "~/features/editor/session/state";
import { amount } from "~/features/study/course";
import type { Display } from "./display";

export function structureDisplay(section: string, item: Row, title: string): Display {
  const slug = label(item.slug);

  if (section === "categorias") {
    const courses = tag(item.courseCount, "disciplina", "disciplinas");
    const subjects = tag(item.subjectCount, "assunto", "assuntos");

    return { title, meta: [slug, iconSummary(item)], tags: [...courses, ...subjects] };
  }

  if (section === "disciplinas") {
    const category = label(item.areaName || item.area);
    const stages = tag(item.moduleCount, "etapa", "etapas");

    return { title, meta: [category, slug, iconSummary(item)], tags: stages };
  }

  const lessons = tag(item.lessonCount, "aula", "aulas");

  return { title, meta: [label(item.courseTitle), slug], tags: lessons };
}

function tag(value: unknown, singular: string, plural: string): Tag[] {
  return typeof value === "number" ? [{ label: amount(value, singular, plural) }] : [];
}

function label(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

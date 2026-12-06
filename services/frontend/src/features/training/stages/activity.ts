import { groups } from "~/features/study/course";
import { lessonLink } from "~/features/study/routing";
import type { Activity } from "./outline";

export function groupedActivities(items: Activity[] = []) {
  const rows = items.map((item, index) => ({
    item,
    number: index + 1,
    destination: target(item),
  }));

  return groups(rows, ({ destination }) => destination.group);
}

function target(item: Activity) {
  if (item.lesson) {
    const exercise = item.note?.trim() === "Exercício do Atlas";
    return {
      title: item.lesson.title,
      minutes: exercise ? undefined : item.lesson.readingMinutes || undefined,
      note: exercise ? undefined : item.note?.trim(),
      label: exercise ? "Praticar" : "Ler aula",
      group: exercise ? "Exercícios do Atlas" : "Aulas",
      href: lessonLink(item.lesson) + (exercise ? "?modo=exercicios" : ""),
    };
  }

  if (item.question) {
    const q = item.question;
    return {
      title: item.note ?? `Questão ${q.number}`,
      detail: `${q.exam.institution.shortName} ${q.exam.year} · Questão ${q.number}`,
      group: "Questões de vestibular",
      label: "Resolver",
      href: `/questoes/${q.id}`,
    };
  }

  return {
    title: item.essay?.title ?? item.note ?? "Proposta de redação",
    detail: item.essay?.year?.toString(),
    note: item.note?.trim(),
    group: "Redações",
    label: "Abrir proposta",
    href: `/redacoes/${item.essay?.id}`,
  };
}

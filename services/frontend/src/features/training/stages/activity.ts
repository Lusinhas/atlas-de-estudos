import { groups } from "~/features/study/course";
import { lessonLink } from "~/features/study/routing";
import type { Activity } from "./outline";

export type Entry = ReturnType<typeof entries>[number];

export function groupedActivities(items: Activity[] = []) {
  return groups(entries(items), ({ destination }) => destination.group);
}

function entries(items: Activity[]) {
  return items.map((item, index) => ({
    item,
    number: index + 1,
    destination: destination(item),
  }));
}

export function destination(item: Activity) {
  if (item.lesson) {
    const exercise = item.note?.trim() === "Exercício do Atlas";
    return {
      title: item.lesson.title,
      minutes: exercise ? undefined : item.lesson.readingMinutes || undefined,
      note: exercise ? undefined : item.note?.trim(),
      label: exercise ? "Praticar" : "Ler aula",
      group: exercise ? "Exercícios do Atlas" : "Aulas",
      href: lessonLink(item.lesson) + (exercise ? "?modo=exercicios" : ""),
      activity: exercise ? "exercise" : "lesson",
    };
  }

  if (item.question) {
    const { id, number, exam } = item.question;
    const source = `${exam.institution.shortName} ${exam.year}`;
    return {
      title: item.note ?? `Questão ${number}`,
      detail: [source, `nº ${number}`],
      group: "Questões de vestibular",
      label: "Resolver",
      href: `/questoes/${id}`,
      activity: "question",
    };
  }

  return {
    title: item.essay?.title ?? item.note ?? "Proposta de redação",
    detail: ["Proposta", item.essay?.year ? String(item.essay.year) : ""].filter(
      Boolean,
    ),
    note: item.note?.trim(),
    group: "Redações",
    label: "Abrir proposta",
    href: `/redacoes/${item.essay?.id}`,
    activity: "essay",
  };
}

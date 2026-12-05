import { lessonLink } from "~/features/study/routing";
import type { Activity } from "./outline";

export function target(item: Activity) {
  if (item.lesson) {
    const exercise = !!item.note;
    return {
      title: item.lesson.title,
      detail: exercise
        ? "Exercício do Atlas"
        : `${item.lesson.readingMinutes} min de leitura`,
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
      group: "Questões",
      label: "Resolver",
      href: `/questoes/${q.id}`,
    };
  }
  return {
    title: item.essay?.title ?? item.note ?? "Proposta de redação",
    detail: "Proposta de redação",
    group: "Redações",
    label: "Escrever",
    href: `/redacoes/${item.essay?.id}`,
  };
}

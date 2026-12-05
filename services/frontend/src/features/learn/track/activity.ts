import type { TrainingItemDto } from "@atlas/core";
import { readingPath, route } from "@/application/data";

type Kind = "lessons" | "practice" | "questions" | "essays";

export interface Activity {
  id: string;
  kind: Kind;
  title: string;
  meta?: string;
  note?: string | null;
  to: string;
}

export function activity(item: TrainingItemDto): Activity | undefined {
  const id = item.id;
  const note = item.note?.trim();

  if (item.lesson) {
    const practice = note === "Exercício do Atlas";
    const path = readingPath(item.lesson.courseSlug, item.lesson.urlSlug);
    const minutes = item.lesson.readingMinutes;

    return {
      id,
      kind: practice ? "practice" : "lessons",
      title: item.lesson.title,
      meta: !practice && minutes > 0 ? `${minutes} min de leitura` : undefined,
      note: practice ? null : note,
      to: practice ? `${path}?modo=exercicios` : path,
    };
  }

  if (item.question) {
    const { number, exam } = item.question;
    const name = `Questão ${number}`;
    const topic =
      note && note.length <= 120 && !/[\r\n]/u.test(note) ? note : undefined;
    const edition = `${exam.institution.shortName} ${exam.year}`;

    return {
      id,
      kind: "questions",
      title: topic ?? name,
      meta: topic ? `${edition} · ${name}` : edition,
      note: topic ? null : note,
      to: route("questoes", item.question.id),
    };
  }

  if (item.essay) {
    return {
      id,
      kind: "essays",
      title: item.essay.title,
      meta: String(item.essay.year),
      note,
      to: route("redacoes", item.essay.id),
    };
  }
}

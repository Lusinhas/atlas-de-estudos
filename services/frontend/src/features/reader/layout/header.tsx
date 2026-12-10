import type { Reading } from "~/features/lesson/publication";
import { Prose } from "~/ui/content/prose";
import { PageHeader } from "~/ui/page";

interface Props {
  data: Reading;
  questions: boolean;
}

export function ReaderHeader({ data, questions }: Props) {
  const { subtitle } = data.lesson;

  return (
    <PageHeader
      title={data.lesson.title}
      description={subtitle ? <Prose compact="label" text={subtitle} /> : undefined}
      meta={facts(data, data.assessment ?? questions)}
    />
  );
}

function facts({ lesson, stage, study }: Reading, questions: boolean) {
  const strategy = lesson.course?.slug === "estrategias-de-prova";
  const unit = unitTitle(lesson, stage?.title);
  const items: string[] = [];

  if (stage) {
    items.push(`Etapa: ${stage.title}`);
  }

  if (unit) {
    items.push(`Unidade: ${unit}`);
  }

  if (lesson.readingMinutes > 0) {
    items.push(`Leitura: ${lesson.readingMinutes} min`);
  }

  if (questions) {
    items.push("Questões: 3");
  }

  if (study.coursePosition && study.courseTotal) {
    const kind = strategy ? "Estratégia" : "Aula";

    items.push(`${kind}: ${study.coursePosition} de ${study.courseTotal}`);
  }

  return items;
}

function unitTitle(lesson: Reading["lesson"], stage?: string) {
  const module = lesson.module?.title?.trim();
  const repeated = [lesson.title, lesson.course?.title, stage].includes(module);

  return module && !repeated ? module : undefined;
}

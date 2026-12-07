import type { Reading } from "~/features/reading/publication";
import { Data } from "~/features/study/layout";
import { lessonTrail } from "~/features/study/routing";
import { Crumb, PageHeader } from "~/ui/page";

interface Props {
  data: Reading;
  strategy: boolean;
}

export function ReaderHeader({ data, strategy }: Props) {
  const { lesson } = data;

  return (
    <div className="st-readerhead">
      <Crumb trail={[...lessonTrail(lesson), { label: lesson.title }]} />
      <PageHeader
        area={strategy ? "training" : "study"}
        eyebrow={lesson.module?.title}
        title={lesson.title}
        description={lesson.subtitle}
      >
        <Data items={facts(data)} />
      </PageHeader>
    </div>
  );
}

function facts({ lesson, stage }: Reading) {
  const items: [string, string][] = [];

  if (stage) {
    items.push([`Etapa ${stage.position + 1}`, stage.title]);
  }

  if (lesson.readingMinutes > 0) {
    items.push(["Leitura", `${lesson.readingMinutes} min`]);
  }

  return items;
}

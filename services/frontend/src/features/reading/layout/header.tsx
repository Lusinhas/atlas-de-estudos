import type { Reading } from "~/features/reading/publication";
import { kinds } from "~/features/study/course";
import { Facts } from "~/features/study/layout";
import { courseLink, lessonTrail } from "~/features/study/routing";
import { AtlasIcon, PageHeader } from "~/ui/elements";
import { Crumb } from "~/ui/page";

export function ReaderHeader({ data, strategy }: { data: Reading; strategy: boolean }) {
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
        <Details data={data} strategy={strategy} />
      </PageHeader>
    </div>
  );
}

interface DetailsProps {
  data: Reading;
  strategy: boolean;
}

function Details({ data: { lesson, stage }, strategy }: DetailsProps) {
  const kind = kinds[lesson.kind ?? "base"] ?? kinds.base;
  const facts = [strategy ? "Estratégia de prova" : kind];
  const base = courseLink(lesson.course?.slug ?? "");

  if (lesson.readingMinutes > 0) {
    facts.push(`${lesson.readingMinutes} min de leitura`);
  }

  return (
    <div className="st-meta">
      {stage && (
        <a
          className="tag area"
          href={`${base}?etapa=${stage.slug}#etapa-${stage.slug}`}
        >
          <AtlasIcon name="track" size={16} />
          Etapa {stage.position + 1} · {stage.title}
        </a>
      )}
      <Facts items={facts} />
    </div>
  );
}

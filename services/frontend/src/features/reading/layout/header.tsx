import { Fragment } from "react";
import type { Reading } from "~/features/reading/publication";
import { kinds } from "~/features/study/course";
import { AtlasIcon, PageHeader } from "~/ui/elements";

export function ReaderHeader({ data, strategy }: { data: Reading; strategy: boolean }) {
  const { lesson } = data;
  const base = `/aulas/${lesson.course?.slug}`;
  const trail = strategy
    ? [
        ["Treinos guiados", "/treinos"],
        ["Estratégias de prova", "/treinos/estrategias"],
      ]
    : [
        ["Biblioteca de aulas", "/aulas"],
        [lesson.course?.title ?? "Curso", base],
      ];

  return (
    <div className="st-readerhead">
      <nav className="crumb" aria-label="Caminho da página">
        <a href="/">Início</a>
        {trail.map(([label, href]) => (
          <Fragment key={href}>
            <span aria-hidden="true">/</span>
            <a href={href}>{label}</a>
          </Fragment>
        ))}
      </nav>
      <PageHeader
        area={strategy ? "training" : "study"}
        eyebrow={lesson.module?.title}
        title={lesson.title}
        description={lesson.subtitle}
      >
        <Facts data={data} strategy={strategy} base={base} />
      </PageHeader>
    </div>
  );
}

function Facts({
  data: { lesson, stage },
  strategy,
  base,
}: {
  data: Reading;
  strategy: boolean;
  base: string;
}) {
  const kind = kinds[lesson.kind ?? "base"] ?? kinds.base;

  return (
    <div className="st-meta">
      {stage && (
        <a
          className="tag area"
          href={`${base}?etapa=${stage.slug}#etapa-${stage.slug}`}
        >
          <AtlasIcon name="track" size={14} />
          Etapa {stage.position + 1} · {stage.title}
        </a>
      )}
      <div className="meta">
        <span>{strategy ? "Estratégia de prova" : kind}</span>
        {lesson.readingMinutes > 0 && (
          <span>{lesson.readingMinutes} min de leitura</span>
        )}
      </div>
      <a className="button quiet small" href={`/caderno/sem-rede?aula=${lesson.id}`}>
        <AtlasIcon name="download" size={16} />
        Consultar estudo sem rede
      </a>
    </div>
  );
}

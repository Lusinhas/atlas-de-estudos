import type { LessonSearchHitDto, SearchResultDto } from "@atlas/core";
import { Fragment } from "react";

import { searchOrder } from "@/application/data/catalog/order";
import { route } from "@/application/data/navigation/paths";
import { readingPath } from "@/application/data/navigation/reading";
import { Results, Section, Tile } from "@/ui";
import { QuestionMatches } from "./questions";

export function SearchSections({ results }: { results: SearchResultDto }) {
  const panels = {
    questions: <QuestionMatches items={results.questions} query={results.query} />,
    lessons: <Readings title="Aulas" items={results.lessons} />,
    strategies: <Readings title="Estratégias de prova" items={results.strategies} />,
    essays: (
      <Section title="Redações">
        <Results>
          {results.essays.map((item) => (
            <Tile
              key={item.id}
              title={item.title}
              meta={item.theme}
              to={route("redacoes", item.id)}
            />
          ))}
        </Results>
      </Section>
    ),
  };

  return searchOrder(results.intent).map((key) =>
    results[key]?.length ? <Fragment key={key}>{panels[key]}</Fragment> : null,
  );
}

function Readings({
  title,
  items = [],
}: {
  title: string;
  items?: LessonSearchHitDto[];
}) {
  return (
    <Section title={title}>
      <Results>
        {items.map((item) => (
          <Tile
            key={item.id}
            title={item.title}
            meta={`${item.readingMinutes} min de leitura`}
            to={readingPath(item.courseSlug, item.urlSlug || item.slug)}
          />
        ))}
      </Results>
    </Section>
  );
}

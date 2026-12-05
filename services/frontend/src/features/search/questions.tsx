import type { QuestionSearchHitDto } from "@atlas/core";

import { questionLabel } from "@/application/data/catalog/labels";
import { route } from "@/application/data/navigation/paths";
import { Button, Results, Section, Tile } from "@/ui";
import { Inline } from "@/ui/material";
import { previewText } from "@/ui/material/preview/excerpt.ts";
import { categoryLimit } from "./query";

export function QuestionMatches({
  items,
  query,
}: {
  items: QuestionSearchHitDto[];
  query: string;
}) {
  const href = `/questoes?${new URLSearchParams({ busca: query })}`;

  return (
    <Section
      title="Questões"
      action={
        items.length >= categoryLimit && (
          <Button to={href} variant="light">
            Ver todas as questões
          </Button>
        )
      }
    >
      <Results className="searchQuestions">
        {items.map((item) => {
          const { exam, number } = item;
          const name = questionLabel(number);
          const meta = [
            exam.institution.shortName,
            exam.year,
            number == null ? "" : name,
          ];

          return (
            <Tile
              key={item.id}
              title={<Inline text={previewText(item.statementPreview) || name} />}
              meta={meta.filter(Boolean).join(" · ")}
              to={route("questoes", item.id)}
            />
          );
        })}
      </Results>
    </Section>
  );
}

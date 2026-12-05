import type { ExamDetailDto } from "@atlas/core";

import { label } from "@/application/data";
import { CatalogCard } from "@/ui";
import { Inline } from "@/ui/material";
import { previewText } from "@/ui/material/preview/excerpt.ts";

import { questionPath } from "../booklet/context";

type Questions = ExamDetailDto["questions"]["items"];

export function BookletQuestions({
  items,
  booklet,
}: {
  items: Questions;
  booklet?: string;
}) {
  if (!items.length) {
    return <p>As questões deste caderno ainda não foram individualizadas.</p>;
  }

  return (
    <ul className="bookletQuestions" aria-label="Questões do caderno">
      {items.map((item) => (
        <CatalogCard
          difficulty={item.difficulty}
          key={item.id}
          title={`Questão ${item.number}`}
          to={questionPath(item.id, booklet)}
          metadata={[item.subject?.name, label(item.kind)]}
          description={<Inline text={previewText(item.statementPreview)} />}
          action="Resolver"
        />
      ))}
    </ul>
  );
}

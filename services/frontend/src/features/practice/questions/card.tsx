import type { QuestionListItemDto } from "@atlas/core";

import { label, questionLabel, route } from "@/application/data";
import { CatalogCard } from "@/ui";
import { Inline } from "@/ui/material";
import { previewText } from "@/ui/material/preview/excerpt.ts";

export function QuestionCard({ item }: { item: QuestionListItemDto }) {
  const { exam, subject } = item;
  const number = questionLabel(item.number);
  const topic = item.topic?.name.trim();
  const preview = !topic && previewText(item.statementPreview);
  const qualification = exam.booklet.match(/^[12][º°]\s+Exame de Qualificação\b/iu);
  const title = topic || (preview && <Inline text={preview} />) || number;

  return (
    <CatalogCard
      difficulty={item.difficulty}
      to={route("questoes", item.id)}
      metadata={[
        `${exam.institution.shortName} ${exam.year}`,
        qualification?.[0] ?? exam.phase,
        title !== number && number,
      ]}
      title={title}
      description={
        <span className="lessonCardMeta questionRowFacts">
          {subject?.name && <span>{subject.name}</span>}
          <span>{label(item.kind)}</span>
          {item.hasSolution && <span>Com resolução</span>}
        </span>
      }
      action="Resolver"
    />
  );
}

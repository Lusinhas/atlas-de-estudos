import type { LessonSummaryDto } from "@atlas/core";

import { label, lessonPath, strategyCourse } from "@/application/data";
import { CatalogCard, CatalogList } from "@/ui";

interface LessonRowsProps {
  items: LessonSummaryDto[];
  inCourse?: boolean;
}

export function LessonRows({ items, inCourse = false }: LessonRowsProps) {
  if (!items.length) {
    return null;
  }

  const strategies = items[0]?.course.slug === strategyCourse;

  return (
    <CatalogList label={strategies ? "Estratégias disponíveis" : "Aulas disponíveis"}>
      {items.map((item) => (
        <CatalogCard
          key={item.id}
          to={lessonPath(item)}
          title={item.title}
          description={item.subtitle ?? undefined}
          metadata={[
            !inCourse && item.course.title,
            label(item.kind),
            `${item.readingMinutes} min`,
          ]}
          action={strategies ? "Ler estratégia" : "Ler aula"}
        />
      ))}
    </CatalogList>
  );
}

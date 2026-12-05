import type { CourseOutlineDto } from "@atlas/core";
import { Link } from "react-router";

import { label, readingPath } from "@/application/data";
import { Icon } from "@/ui";

type ReadingsProps = { readings: CourseOutlineDto["complements"]; ordered?: boolean };

export function allBase(readings: ReadingsProps["readings"]) {
  return readings.length > 0 && readings.every((lesson) => lesson.kind === "base");
}

export function Readings({ readings, ordered = false }: ReadingsProps) {
  if (!readings.length) {
    return null;
  }

  const showKind = !allBase(readings);
  const List = ordered ? "ol" : "ul";

  return (
    <List
      className="courseReadings"
      aria-label={ordered ? "Aulas da sequência" : "Aulas da unidade"}
    >
      {readings.map((lesson, index) => (
        <li key={lesson.id}>
          <Link
            className="courseReading"
            to={readingPath(lesson.courseSlug, lesson.urlSlug || lesson.slug)}
            data-press-group=""
            viewTransition
          >
            <span className="readingIndex" aria-hidden="true">
              {ordered ? index + 1 : <Icon name="book" size={16} />}
            </span>
            <strong>{lesson.title}</strong>
            <small>
              {showKind && <span className="readingKind">{label(lesson.kind)}</span>}
              <span className="readingTime">
                <Icon name="clock" size={14} />
                {lesson.readingMinutes} min
              </span>
            </small>
            <span className="readCue" data-relief="">
              <span>Ler aula</span> <Icon name="arrow" size={15} />
            </span>
          </Link>
        </li>
      ))}
    </List>
  );
}

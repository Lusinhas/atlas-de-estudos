import type { LessonDetailDto } from "@atlas/core";
import { Link } from "react-router";

import {
  lessonPath,
  readingNoun,
  readingPath,
  strategyCourse,
} from "@/application/data";
import { Icon } from "@/ui";

import { UnitIntro } from "../../study/theory";
import type { Mode } from "./views";

type Neighbor = NonNullable<LessonDetailDto["next"]>;

export function Sequence({ detail, mode }: { detail: LessonDetailDto; mode: Mode }) {
  const { previous, lesson, next, study } = detail;
  const { coursePosition, courseTotal, unit } = study ?? {};

  const noun = readingNoun(lesson.course.slug);
  const strategy = lesson.course.slug === strategyCourse;
  const firstIsPrevious = Boolean(
    previous && previous.urlSlug === unit?.lessons[0]?.slug,
  );

  return (
    <aside className="lessonSequence">
      <header className="sequenceTitle">
        <small>Na sequência</small>
        <h2>{lesson.course.title}</h2>
        {coursePosition && courseTotal && (
          <p>
            {noun} {coursePosition} de {courseTotal}
          </p>
        )}
      </header>
      <nav aria-label={strategy ? "Sequência de estratégias" : "Sequência de aulas"}>
        {unit && mode === "teoria" && (unit.opening.length > 0 || !firstIsPrevious) && (
          <UnitIntro unit={unit} course={lesson.course.slug} current={lesson.urlSlug} />
        )}
        <ol data-siblings="readings" data-reading={lessonPath(lesson)}>
          {previous ? (
            <Step
              item={previous}
              rel="prev"
              label={
                firstIsPrevious
                  ? `${noun} anterior · abertura da unidade`
                  : `${noun} anterior`
              }
              mode={mode}
            />
          ) : (
            coursePosition === 1 && (
              <li className="sequenceStart">
                Esta {noun.toLocaleLowerCase("pt-BR")} abre a sequência de estudos.
              </li>
            )
          )}
          {next && <Step item={next} rel="next" label="A seguir" mode={mode} />}
        </ol>
        <Link
          className="sequenceCourse"
          to={readingPath(lesson.course.slug)}
          viewTransition
        >
          {strategy ? "Ver estratégias de prova" : "Ver aulas do curso"}{" "}
          <Icon name="arrow" size={15} />
        </Link>
      </nav>
    </aside>
  );
}

interface StepProps {
  item: Neighbor;
  label: string;
  mode: Mode;
  rel: "prev" | "next";
}

function Step({ item, label, mode, rel }: StepProps) {
  const href = lessonPath(item);
  const to = mode === "teoria" ? href : `${href}?modo=${mode}`;

  return (
    <li>
      <Link className="lessonStep" to={to} rel={rel} viewTransition>
        <small>{label}</small>
        <strong>{item.title}</strong>
      </Link>
    </li>
  );
}

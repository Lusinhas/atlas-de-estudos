import type { LessonDetailDto } from "@atlas/core";
import { Link } from "react-router";
import { label, readingPath, strategyCourse } from "@/application/data";
import { AdminLink, Breadcrumb, Icon } from "@/ui";

import { useDivider } from "./divider";

export function LessonHeader({
  lesson,
  stage,
}: Pick<LessonDetailDto, "lesson" | "stage">) {
  const facts = useDivider();
  const strategies = lesson.course.slug === strategyCourse;

  return (
    <header className="lessonHeader">
      <Breadcrumb
        steps={[
          strategies
            ? ["/treinos", "Treinos guiados"]
            : ["/aulas", "Biblioteca de aulas"],
          [readingPath(lesson.course.slug), lesson.course.title],
        ]}
      />
      <div className="lessonMast">
        <div className="lessonByline">
          <p className="lessonModule">
            <Icon name="book" size={17} />
            {lesson.module.title}
          </p>
          <AdminLink section="lessons" id={lesson.id} />
        </div>
        <h1 id="lesson-title">{lesson.title}</h1>
        {lesson.subtitle && <p className="lessonSubtitle">{lesson.subtitle}</p>}
        <div className="lessonFacts" ref={facts}>
          <div className="lessonContext">
            {stage && (
              <Link
                to={
                  readingPath(lesson.course.slug) +
                  "?" +
                  new URLSearchParams({ etapa: stage.slug }) +
                  "#etapa-" +
                  encodeURIComponent(stage.slug)
                }
                viewTransition
              >
                <Icon name="track" size={16} />
                <span>
                  Etapa {stage.position + 1} · {stage.title}
                </span>
              </Link>
            )}
            <div className="lessonMeasures">
              <span>
                {stage && (
                  <i className="stageSeparator" aria-hidden="true">
                    ·
                  </i>
                )}
                <Icon name="book" size={15} />
                {strategies ? "Estratégia de prova" : label(lesson.kind)}
              </span>
              <span>
                <i aria-hidden="true">·</i>
                <Icon name="clock" size={15} />
                {lesson.readingMinutes} min de leitura
              </span>
            </div>
          </div>
          <Link
            className="lessonOffline"
            to={`/caderno/sem-rede?aula=${encodeURIComponent(lesson.id)}`}
          >
            <i className="offlineSeparator" aria-hidden="true">
              ·
            </i>
            <Icon name="download" size={16} />
            Consultar estudo sem rede
          </Link>
        </div>
      </div>
    </header>
  );
}

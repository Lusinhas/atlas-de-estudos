import type { LessonListDto } from "@atlas/core";
import { Link } from "react-router";

import { count, readingPath } from "@/application/data";
import { Empty } from "@/application/data/controls";
import { Icon, Section } from "@/ui";

type Courses = LessonListDto["facets"]["courses"];

export function CourseDirectory({ courses }: { courses: Courses }) {
  return (
    <Section title="Cursos por disciplina">
      {!courses.length && <Empty text="Nenhum curso encontrado nesta seleção." />}
      <ul className="courseDirectory">
        {courses.map((course) => (
          <li key={course.slug}>
            <Link to={readingPath(course.slug)} data-relief="" viewTransition>
              <strong>{course.title}</strong>
              <span>
                {course.stageCount
                  ? `${count(course.stageCount, "etapa", "etapas")} · `
                  : ""}
                {count(course.count, "aula", "aulas")}
              </span>
              <Icon name="arrow" size={17} />
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}

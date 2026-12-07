import { amount, areas, type Course } from "~/features/study/course";
import { Section } from "~/features/study/layout";
import { AtlasIcon } from "~/ui/elements";

export function Courses({ courses }: { courses: Course[] }) {
  return (
    <Section
      title="Cursos por disciplina"
      meta={amount(courses.length, "curso", "cursos")}
    >
      {courses.length ? (
        <ul className="grid st-courses">
          {courses.map((course) => (
            <li key={course.id}>
              <a className="card" href={`/aulas/${course.slug}`}>
                <strong>{course.title}</strong>
                <span className="eyebrow">{areas[course.area] ?? "Aulas"}</span>
                <span className="meta">
                  {!!course.stageCount && (
                    <span>{amount(course.stageCount, "etapa", "etapas")}</span>
                  )}
                  <span>{amount(course.count, "aula", "aulas")}</span>
                </span>
                <span className="st-cue" aria-hidden="true">
                  <AtlasIcon name="arrow" size={16} />
                </span>
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p role="status" className="panel empty">
          Nenhum curso encontrado nesta seleção.
        </p>
      )}
    </Section>
  );
}

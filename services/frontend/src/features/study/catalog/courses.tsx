import { type AreaFacet, amount, type Course, groups } from "~/features/study/course";
import { Blank, CourseIcon, Group, Line, Panel } from "~/features/study/layout";
import { courseLink } from "~/features/study/routing";

interface Props {
  courses: Course[];
  areas: AreaFacet[];
  scoped: boolean;
}

export function Courses({ courses, areas, scoped }: Props) {
  const order = areas.map((facet) => facet.area);
  const sorted = [...courses].sort((a, b) => rank(order, a.area) - rank(order, b.area));
  const sets = groups(sorted, (course) => course.category?.name || "Outras áreas");
  const action = scoped && (
    <a className="button" href="/aulas">
      Ver todas as áreas
    </a>
  );

  return (
    <Panel
      title="Cursos por disciplina"
      meta={[amount(courses.length, "curso", "cursos")]}
    >
      {sets.map(([label, list]) => (
        <div className="st-set" key={label}>
          <Group title={label} meta={amount(list.length, "curso", "cursos")} />
          <ul className="st-rows" data-emblems>
            {list.map((course) => (
              <li key={course.id}>
                <Line
                  href={courseLink(course.slug)}
                  marker={<CourseIcon course={course} />}
                  title={course.title}
                  detail={course.description?.trim()}
                  facts={facts(course)}
                  cue="Abrir curso"
                />
              </li>
            ))}
          </ul>
        </div>
      ))}
      {!courses.length && (
        <Blank action={action}>Nenhum curso encontrado nesta seleção.</Blank>
      )}
    </Panel>
  );
}

function rank(order: string[], area: string) {
  const index = order.indexOf(area);

  return index < 0 ? order.length : index;
}

function facts(course: Course) {
  const lessons = amount(course.count, "aula", "aulas");

  if (!course.stageCount) {
    return [lessons];
  }

  return [amount(course.stageCount, "etapa", "etapas"), lessons];
}

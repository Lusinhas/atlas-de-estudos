import { amount, areas, type Course, groups } from "~/features/study/course";
import { Blank, Group, Line, Panel } from "~/features/study/layout";

const order = Object.keys(areas);

interface Props {
  courses: Course[];
  scoped: boolean;
}

export function Courses({ courses, scoped }: Props) {
  const sorted = [...courses].sort((a, b) => rank(a.area) - rank(b.area));
  const sets = groups(sorted, (course) => areas[course.area] ?? "Outras áreas");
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
          <ul className="st-rows">
            {list.map((course) => (
              <li key={course.id}>
                <Line
                  href={`/aulas/${course.slug}`}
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

function rank(area: string) {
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

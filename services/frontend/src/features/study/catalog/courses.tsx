import { useId } from "react";
import { type AreaFacet, amount, type Course, groups } from "~/features/study/course";
import {
  Blank,
  CatalogBox,
  CatalogItem,
  CourseIcon,
  type Datum,
} from "~/features/study/layout";
import { CourseProgress } from "~/features/study/progress";
import { courseLink } from "~/features/study/routing";
import { Emblem } from "~/ui/emblem";
import { Island } from "~/ui/islands";

interface Props {
  courses: Course[];
  areas: AreaFacet[];
  scoped: boolean;
}

interface ShelfProps {
  label: string;
  area?: AreaFacet;
  courses: Course[];
}

export function Courses({ courses, areas, scoped }: Props) {
  const order = areas.map((facet) => facet.area);
  const sorted = [...courses].sort((a, b) => rank(order, a.area) - rank(order, b.area));
  const sets = groups(sorted, (course) => course.area);

  return (
    <section className="st-shelves" aria-label="Cursos por disciplina">
      {sets.map(([key, list]) => (
        <Shelf
          key={key}
          label={list[0].category?.name || "Outras áreas"}
          area={areas.find((facet) => facet.area === key)}
          courses={list}
        />
      ))}
      {!courses.length && <Empty scoped={scoped} />}
    </section>
  );
}

function Shelf({ label, area, courses }: ShelfProps) {
  const id = useId();
  const [first] = courses;

  if (courses.length === 1 && first.title === label) {
    return <CatalogBox {...entry(first, 28)} />;
  }

  return (
    <section className="sheet st-shelf" aria-labelledby={id}>
      <header className="sheet-head">
        <h2 id={id}>
          <Emblem sources={[area?.icon, first.category?.icon]} size={28} decorative />
          {label}
        </h2>
        <p>{amount(courses.length, "curso", "cursos")}</p>
      </header>
      <ul className="st-items">
        {courses.map((course) => (
          <li key={course.id}>
            <CatalogItem {...entry(course, 48)} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function entry(course: Course, size: number) {
  return {
    href: courseLink(course.slug),
    title: course.title,
    description: course.description?.trim(),
    icon: <CourseIcon course={course} size={size} />,
    facts: facts(course),
    status: (
      <Island
        name="course-progress"
        component={CourseProgress}
        props={{ slug: course.slug, total: course.count ?? 0 }}
      />
    ),
  };
}

function Empty({ scoped }: { scoped: boolean }) {
  const action = scoped && (
    <a className="button" href="/aulas">
      Ver todas as áreas
    </a>
  );

  return (
    <div className="sheet">
      <Blank action={action}>Nenhum curso encontrado nesta seleção.</Blank>
    </div>
  );
}

function rank(order: string[], area: string) {
  const index = order.indexOf(area);

  return index < 0 ? order.length : index;
}

function facts(course: Course): Datum[] {
  const items: Datum[] = [["Aulas", course.count ?? 0, "lesson"]];

  if (course.stageCount) {
    items.unshift(["Etapas", course.stageCount, "list"]);
  }

  return items;
}

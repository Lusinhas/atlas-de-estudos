import { useId } from "react";
import { type AreaFacet, amount, type Course, groups } from "~/features/study/course";
import { Blank, CatalogItem, CourseIcon } from "~/features/study/layout";
import { CourseProgress } from "~/features/study/progress";
import { courseLink } from "~/features/study/routing";
import { Emblem } from "~/ui/emblem";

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

  return (
    <section className="st-panel st-shelf" aria-labelledby={id}>
      <header className="st-bar">
        <h2 id={id}>
          <Emblem
            sources={[area?.icon, courses[0].category?.icon]}
            size={24}
            decorative
          />
          {label}
        </h2>
        <p className="st-facts">{amount(courses.length, "curso", "cursos")}</p>
      </header>
      <ul className="st-items">
        {courses.map((course) => (
          <li key={course.id}>
            <CatalogItem
              href={courseLink(course.slug)}
              title={course.title}
              description={course.description?.trim()}
              icon={<CourseIcon course={course} size={48} />}
              facts={facts(course)}
              action={
                <CourseProgress
                  slug={course.slug}
                  total={course.count ?? 0}
                  href={courseLink(course.slug)}
                />
              }
            />
          </li>
        ))}
      </ul>
    </section>
  );
}

function Empty({ scoped }: { scoped: boolean }) {
  const action = scoped && (
    <a className="button" href="/aulas">
      Ver todas as áreas
    </a>
  );

  return (
    <div className="st-panel">
      <Blank action={action}>Nenhum curso encontrado nesta seleção.</Blank>
    </div>
  );
}

function rank(order: string[], area: string) {
  const index = order.indexOf(area);

  return index < 0 ? order.length : index;
}

function facts(course: Course): [string, string][] {
  const items: [string, string][] = [["Aulas", String(course.count ?? 0)]];

  if (course.stageCount) {
    items.unshift(["Etapas", String(course.stageCount)]);
  }

  return items;
}

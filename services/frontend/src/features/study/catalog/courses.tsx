import { useId } from "react";
import { type AreaFacet, type Course, groups } from "~/features/study/course";
import { Icon } from "~/ui/elements";
import { Emblem } from "~/ui/emblem";
import { EmptyState } from "~/ui/page";
import { CourseCard } from "./card";

interface Props {
  courses: Course[];
  areas: AreaFacet[];
  scoped: boolean;
}

interface ShelfProps {
  label: string;
  area?: AreaFacet;
  courses: Course[];
  limit?: number;
}

const shelf = 3;

export function Courses({ courses, areas, scoped }: Props) {
  const order = areas.map((facet) => facet.area);
  const sorted = [...courses].sort((a, b) => rank(order, a.area) - rank(order, b.area));
  const sets = groups(sorted, (course) => course.area);

  return (
    <section
      className="st-shelves"
      aria-label="Cursos por disciplina"
      data-scoped={scoped || undefined}
    >
      {sets.map(([key, list]) => (
        <Shelf
          key={key}
          label={list[0].category?.name || "Outras áreas"}
          area={areas.find((facet) => facet.area === key)}
          courses={list}
          limit={scoped ? undefined : shelf}
        />
      ))}
      {!courses.length && <Empty scoped={scoped} />}
    </section>
  );
}

function Shelf({ label, area, courses, limit }: ShelfProps) {
  const id = useId();
  const visible = limit ? courses.slice(0, limit) : courses;
  const more = !!limit && courses.length > 2;

  return (
    <section
      className="st-shelf"
      data-size={Math.min(courses.length, 4)}
      aria-labelledby={id}
    >
      <header className="st-shelf-head">
        <Emblem
          sources={[area?.icon, courses[0].category?.icon]}
          size={36}
          variant="glyph"
          decorative
          className="st-shelf-icon"
        />
        <span className="st-shelf-title">
          <h2 id={id}>{label}</h2>
          <span className="st-shelf-count">
            <b>{courses.length.toLocaleString("pt-BR")}</b>{" "}
            {courses.length === 1 ? "curso" : "cursos"}
          </span>
        </span>
        {area && more && <More area={area} label={label} />}
      </header>
      <ul className="st-cards">
        {visible.map((course) => (
          <li key={course.id}>
            <CourseCard course={course} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function More({ area, label }: { area: AreaFacet; label: string }) {
  const href = `/aulas?${new URLSearchParams({ area: area.area })}`;

  return (
    <a className="button small st-more" href={href}>
      Ver todos
      <span className="visually-hidden"> os cursos de {label}</span>
      <Icon name="next" size={16} />
    </a>
  );
}

function Empty({ scoped }: { scoped: boolean }) {
  const action = scoped && (
    <a className="button" href="/aulas">
      Ver todas as áreas
    </a>
  );

  const [title, text] = scoped
    ? ["Nenhum curso encontrado", "Escolha outra área ou veja todas as áreas."]
    : ["Nenhum curso publicado", "Os cursos aparecem aqui assim que forem publicados."];

  return (
    <div className="sheet">
      <div className="sheet-body">
        <EmptyState status icon="lesson" title={title} action={action}>
          {text}
        </EmptyState>
      </div>
    </div>
  );
}

function rank(order: string[], area: string) {
  const index = order.indexOf(area);

  return index < 0 ? order.length : index;
}

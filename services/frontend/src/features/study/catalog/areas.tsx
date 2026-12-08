import type { CSSProperties } from "react";
import { type AreaFacet, amount, type Collection } from "~/features/study/course";
import { Emblem } from "~/ui/emblem";

type Facets = Collection["facets"];

interface TileProps {
  facet: AreaFacet;
  courses: number;
}

export function Areas({ facets }: { facets: Facets }) {
  const areas = facets.areas.filter((facet) => facet.area);

  if (areas.length < 2) {
    return null;
  }

  const columns = layout(areas.length);
  const style = { "--columns": columns } as CSSProperties;

  return (
    <section className="sheet st-areas" aria-labelledby="explorar-areas">
      <header className="sheet-head">
        <h2 id="explorar-areas">Explorar por área</h2>
        <p>{amount(areas.length, "área", "áreas")}</p>
      </header>
      <ul
        className="st-area-grid"
        style={style}
        data-lonely={areas.length % columns === 1 || undefined}
      >
        {areas.map((facet) => (
          <li key={facet.area}>
            <Tile facet={facet} courses={count(facets, facet.area)} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function Tile({ facet, courses }: TileProps) {
  const href = `/aulas?${new URLSearchParams({ area: facet.area })}`;

  return (
    <a className="st-area" href={href}>
      <Emblem sources={[facet.icon]} size={44} decorative />
      <span className="st-area-copy">
        <strong>{facet.name || facet.area}</strong>
        <span className="st-area-facts">
          <span>{amount(courses, "curso", "cursos")}</span>
          <span>{amount(facet.count, "aula", "aulas")}</span>
        </span>
      </span>
    </a>
  );
}

function layout(total: number) {
  if (total <= 4) {
    return Math.max(total, 1);
  }

  return [4, 3].find((size) => total % size === 0) ?? (total % 4 === 1 ? 3 : 4);
}

function count(facets: Facets, area: string) {
  return facets.courses.filter((course) => course.area === area).length;
}

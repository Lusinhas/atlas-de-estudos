import type { Collection } from "~/features/study/course";
import { updated } from "~/features/study/routing";
import { Emblem } from "~/ui/emblem";

type Facets = Collection["facets"];

interface Props {
  url: URL;
  facets: Facets;
  active: string;
}

interface Choice {
  slug: string;
  name: string;
  icon: unknown;
}

interface ChipProps {
  choice: Choice;
  href: string;
  count: number;
  selected: boolean;
}

const everything: Choice = {
  slug: "",
  name: "Todas as áreas",
  icon: { kind: "preset", name: "stack" },
};

export function Areas({ url, facets, active }: Props) {
  const categories = facets.areas
    .filter((facet) => facet.area)
    .map((facet) => ({
      slug: facet.area,
      name: facet.name || facet.area,
      icon: facet.icon,
    }));

  return (
    <nav aria-label="Filtrar aulas por área" className="st-areas">
      <span className="st-areas-label" aria-hidden="true">
        Área
      </span>
      <span className="st-areas-list">
        {[everything, ...categories].map((choice) => (
          <Chip
            key={choice.slug || "todas"}
            choice={choice}
            href={updated(url, "area", choice.slug === active ? null : choice.slug)}
            count={courses(facets, choice.slug)}
            selected={choice.slug === active}
          />
        ))}
      </span>
    </nav>
  );
}

function Chip({ choice, href, count, selected }: ChipProps) {
  return (
    <a className="chip" aria-current={selected ? "true" : undefined} href={href}>
      <Emblem sources={[choice.icon]} size={24} decorative />
      <span>{choice.name}</span>
      <span className="count">
        {count}
        <span className="visually-hidden">{count === 1 ? " curso" : " cursos"}</span>
      </span>
    </a>
  );
}

function courses(facets: Facets, area: string) {
  return facets.courses.filter((course) => !area || course.area === area).length;
}

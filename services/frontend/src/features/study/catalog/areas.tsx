import { amount, type Collection } from "~/features/study/course";
import { Facts } from "~/features/study/layout";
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
      {[everything, ...categories].map(({ slug, name, icon }) => {
        const selected = slug === active;

        return (
          <a
            key={slug || "todas"}
            aria-current={selected ? "true" : undefined}
            href={updated(url, "area", selected ? null : slug)}
          >
            <Emblem sources={[icon]} size={40} decorative />
            <span className="st-area">
              <strong>{name}</strong>
              <Facts items={summary(facets, slug)} />
            </span>
          </a>
        );
      })}
    </nav>
  );
}

function summary(facets: Facets, area: string) {
  const courses = facets.courses.filter((course) => !area || course.area === area);

  if (!courses.length) {
    return ["Nenhum curso publicado"];
  }

  const counts = facets.areas.filter((facet) => !area || facet.area === area);
  const lessons = counts.reduce((sum, facet) => sum + (facet.count ?? 0), 0);

  return [amount(courses.length, "curso", "cursos"), amount(lessons, "aula", "aulas")];
}

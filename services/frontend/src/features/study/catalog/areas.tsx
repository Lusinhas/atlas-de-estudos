import { amount, areas, type Collection } from "~/features/study/course";
import { Facts } from "~/features/study/layout";
import { updated } from "~/features/study/routing";

type Facets = Collection["facets"];

interface Props {
  url: URL;
  facets: Facets;
  active: string;
}

export function Areas({ url, facets, active }: Props) {
  const options = [["", "Todas as áreas"], ...Object.entries(areas)];

  return (
    <nav aria-label="Filtrar aulas por área" className="st-areas">
      {options.map(([key, label]) => {
        const selected = key === active;

        return (
          <a
            key={key || "todas"}
            aria-current={selected ? "true" : undefined}
            href={updated(url, "area", selected ? null : key)}
          >
            <strong>{label}</strong>
            <Facts items={summary(facets, key)} />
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

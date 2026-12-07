import { amount, areas, type Collection } from "~/features/study/course";
import { updated } from "~/features/study/routing";
import { AtlasIcon } from "~/ui/elements";

interface Props {
  url: URL;
  facets: Collection["facets"];
  active: string;
}

export function Areas({ url, facets, active }: Props) {
  return (
    <nav aria-label="Filtrar aulas por área" className="st-areas">
      {Object.entries(areas).map(([key, label]) => {
        const selected = key === active;

        return (
          <a
            key={key}
            className="card"
            aria-current={selected ? "true" : undefined}
            href={updated(url, "area", selected ? null : key)}
          >
            <span className="st-led" aria-hidden="true" />
            <strong>{label}</strong>
            <small className="eyebrow">{summary(facets, key)}</small>
            <span className="st-cue" aria-hidden="true">
              <AtlasIcon name={selected ? "close" : "arrow"} size={16} />
            </span>
          </a>
        );
      })}
    </nav>
  );
}

function summary(facets: Collection["facets"], area: string) {
  const courses = facets.courses.filter((course) => course.area === area).length;

  if (!courses) {
    return "Nenhum curso publicado";
  }

  const lessons = facets.areas.find((facet) => facet.area === area)?.count ?? 0;

  return `${amount(courses, "curso", "cursos")} · ${amount(lessons, "aula", "aulas")}`;
}

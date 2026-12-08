import { amount, type Collection } from "~/features/study/course";
import { Results } from "~/features/study/results";
import { libraryFilters, places } from "~/features/study/routing";
import { PageHeader } from "~/ui/page";
import { Areas } from "./areas";
import { Courses } from "./courses";
import { Filter } from "./filter";

const description = "Explore as áreas de conhecimento e escolha sua próxima leitura.";

export function Library({ url, data }: { url: URL; data: Collection }) {
  const filters = libraryFilters(url);
  const area = filters.get("area") ?? "";
  const filtered = ["busca", "curso", "formato"].some((key) => filters.get(key));
  const courses = data.facets.courses.filter((course) => !area || course.area === area);
  const total = filtered
    ? amount(data.total, "aula encontrada", "aulas encontradas")
    : amount(courses.length, "curso", "cursos");

  return (
    <>
      <PageHeader
        area="study"
        title={places.library.label}
        description={description}
        icon="stack"
        meta={totals(data.facets)}
      />
      <Filter url={url} facets={data.facets} total={total} />
      <div className="st-results" data-catalog-results tabIndex={-1}>
        {filtered ? (
          <Results url={url} data={data} />
        ) : (
          <>
            {!area && <Areas facets={data.facets} />}
            <Courses courses={courses} areas={data.facets.areas} scoped={!!area} />
          </>
        )}
      </div>
    </>
  );
}

function totals(facets: Collection["facets"]) {
  const lessons = facets.courses.reduce((sum, course) => sum + (course.count ?? 0), 0);

  return [
    amount(facets.courses.length, "curso", "cursos"),
    amount(lessons, "aula", "aulas"),
  ];
}

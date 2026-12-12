import { amount, type Collection } from "~/features/study/course";
import { LessonProgress } from "~/features/study/progress";
import { Results } from "~/features/study/results";
import { libraryFilters, places } from "~/features/study/routing";
import { Island } from "~/ui/islands";
import { PageHeader } from "~/ui/page";
import { Courses } from "./courses";
import { Filter } from "./filter";

const description = "Aulas organizadas por área de conhecimento e disciplina.";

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
        cover="lesson"
        icon="stack"
        meta={totals(data.facets)}
      />
      <Filter url={url} facets={data.facets} total={total} />
      {filtered && (
        <div hidden>
          <Island name="lesson-progress" component={LessonProgress} props={{}} />
        </div>
      )}
      <div className={filtered ? "st-results st-lessons" : "st-results"}>
        {filtered ? (
          <Results url={url} data={data} />
        ) : (
          <Courses courses={courses} areas={data.facets.areas} scoped={!!area} />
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

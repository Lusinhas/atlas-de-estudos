import { amount, type Collection } from "~/features/study/course";
import { Banner } from "~/features/study/layout";
import { Results } from "~/features/study/results";
import { libraryFilters, places } from "~/features/study/routing";
import { Emblem } from "~/ui/emblem";
import { Crumb } from "~/ui/page";
import { Areas } from "./areas";
import { Courses } from "./courses";
import { Filter } from "./filter";

export function Library({ url, data }: { url: URL; data: Collection }) {
  const filters = libraryFilters(url);
  const area = filters.get("area") ?? "";
  const category = area ? data.facets.areas.find((facet) => facet.area === area) : null;
  const filtered = ["busca", "curso", "formato"].some((key) => filters.get(key));
  const courses = data.facets.courses.filter((course) => !area || course.area === area);
  const lessons = courses.reduce((sum, course) => sum + (course.count ?? 0), 0);

  return (
    <>
      <Crumb trail={[{ label: places.library.label }]} />
      <Banner
        area="study"
        eyebrow={category ? `Aulas · ${category.name || category.area}` : "Aulas"}
        title={places.library.label}
        image="/art/sections/library.png"
        art={category && <Emblem sources={[category.icon]} size={128} decorative />}
        description="Explore as áreas de conhecimento e escolha sua próxima leitura."
        facts={[
          amount(courses.length, "curso", "cursos"),
          amount(lessons, "aula", "aulas"),
        ]}
      />
      <Areas url={url} facets={data.facets} active={area} />
      <Filter params={filters} facets={data.facets} />
      {filtered ? (
        <Results url={url} data={data} />
      ) : (
        <Courses courses={courses} areas={data.facets.areas} scoped={!!area} />
      )}
    </>
  );
}

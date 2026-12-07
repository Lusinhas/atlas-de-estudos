import type { Collection } from "~/features/study/course";
import { Results } from "~/features/study/results";
import { libraryFilters, places } from "~/features/study/routing";
import { Emblem } from "~/ui/emblem";
import { PageHeader } from "~/ui/page";
import { Courses } from "./courses";
import { Filter } from "./filter";

const description = "Explore as áreas de conhecimento e escolha sua próxima leitura.";

export function Library({ url, data }: { url: URL; data: Collection }) {
  const filters = libraryFilters(url);
  const area = filters.get("area") ?? "";
  const category = data.facets.areas.find((facet) => !!area && facet.area === area);
  const filtered = ["busca", "curso", "formato"].some((key) => filters.get(key));
  const courses = data.facets.courses.filter((course) => !area || course.area === area);

  return (
    <>
      <PageHeader
        area="study"
        title={places.library.label}
        description={description}
        eyebrow={category && (category.name || category.area)}
        icon="stack"
        art={category && <Emblem sources={[category.icon]} size={64} decorative />}
      />
      <Filter url={url} params={filters} facets={data.facets} area={area} />
      {filtered ? (
        <Results url={url} data={data} />
      ) : (
        <Courses courses={courses} areas={data.facets.areas} scoped={!!area} />
      )}
    </>
  );
}

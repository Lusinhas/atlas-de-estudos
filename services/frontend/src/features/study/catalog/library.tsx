import { amount, areas, type Collection, dictionary } from "~/features/study/course";
import { Banner, Trail } from "~/features/study/layout";
import { Results } from "~/features/study/results";
import { libraryFilters } from "~/features/study/routing";
import { Areas } from "./areas";
import { Courses } from "./courses";
import { Filter } from "./filter";

const art = dictionary({
  humanas: "area-humanas.png",
  linguagens: "area-linguagens.png",
  matematica: "area-matematica.webp",
  natureza: "area-natureza.webp",
});

export function Library({ url, data }: { url: URL; data: Collection }) {
  const filters = libraryFilters(url);
  const area = filters.get("area") ?? "";
  const filtered = ["busca", "curso", "formato"].some((key) => filters.get(key));
  const courses = data.facets.courses.filter((course) => !area || course.area === area);
  const lessons = courses.reduce((sum, course) => sum + (course.count ?? 0), 0);

  return (
    <>
      <Trail items={[["Início", "/"], ["Biblioteca de aulas"]]} />
      <Banner
        area="study"
        eyebrow={areas[area] ? `Aulas · ${areas[area]}` : "Aulas"}
        title="Biblioteca de aulas"
        image={`/art/sections/${art[area] ?? "library.png"}`}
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
        <Courses courses={courses} scoped={!!area} />
      )}
    </>
  );
}

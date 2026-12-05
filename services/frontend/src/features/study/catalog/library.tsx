import { areas, type Collection } from "~/features/study/course";
import { Banner, Section, Trail } from "~/features/study/layout";
import { libraryFilters, updated } from "~/features/study/routing";
import { Icon } from "~/ui/elements";
import { Filter } from "./filter";
import { Results } from "./results";

export function Library({ url, data }: { url: URL; data: Collection }) {
  const filters = libraryFilters(url);
  const area = filters.get("area");
  const filtered = ["busca", "curso", "formato"].some((key) => filters.get(key));
  const courses = data.facets.courses.filter((c) => !area || c.area === area);

  return (
    <>
      <Trail items={[["Início", "/"], ["Biblioteca"]]} />
      <Banner
        large
        title="Biblioteca de aulas"
        image="/art/sections/library.png"
        description="Explore as áreas de conhecimento e escolha sua próxima leitura."
      />
      <Section title="Explore por área">
        <div className="st-areas">
          {Object.entries(areas).map(([key, label]) => (
            <a
              key={key}
              data-area={key}
              aria-current={key === area ? "true" : undefined}
              href={updated(url, "area", key === area ? null : key)}
            >
              <img
                alt=""
                src={
                  "/art/sections/area-" +
                  key +
                  (["matematica", "natureza"].includes(key) ? ".webp" : ".png")
                }
              />
              <strong>{label}</strong>
              <span aria-hidden="true">
                <Icon name="arrow" size={16} />
              </span>
            </a>
          ))}
        </div>
      </Section>
      <Section title="Encontre uma aula">
        <Filter params={filters} facets={data.facets} />
      </Section>
      {filtered ? (
        <Results url={url} data={data} />
      ) : (
        <Section title="Cursos por disciplina">
          <div className="st-courses">
            {courses.map((c) => (
              <a className="st-box" key={c.id} href={`/aulas/${c.slug}`}>
                <strong>{c.title}</strong>
                <small>
                  {c.stageCount} etapas · {c.count} aulas
                </small>
                <span aria-hidden="true">
                  <Icon name="arrow" size={16} />
                </span>
              </a>
            ))}
          </div>
        </Section>
      )}
    </>
  );
}

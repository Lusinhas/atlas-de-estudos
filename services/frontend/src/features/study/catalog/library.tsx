import { areas, type Collection } from "~/features/study/course";
import { Banner, Section, Trail } from "~/features/study/layout";
import { libraryFilters, updated } from "~/features/study/routing";
import { DrawIcon } from "~/ui/elements/symbols";
import { Filter } from "./filter";
import { Results } from "./results";

const arrow = "M4 12h15 m-6-6 6 6-6 6";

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
        <nav aria-label="Filtrar aulas por área" className="st-areas">
          {Object.entries(areas).map(([key, label]) => (
            <a
              key={key}
              data-area={key}
              data-relief=""
              aria-current={key === area ? "true" : undefined}
              href={updated(url, "area", key === area ? null : key)}
            >
              <span className="st-area-art">
                <img
                  alt=""
                  src={
                    "/art/sections/area-" +
                    key +
                    (["matematica", "natureza"].includes(key) ? ".webp" : ".png")
                  }
                />
              </span>
              <strong>{label}</strong>
              <span className="st-area-indicator" aria-hidden="true">
                {key === area ? (
                  <DrawIcon stroke="m4 12 5 5L20 6" size={16} weight={2.35} />
                ) : (
                  <DrawIcon stroke={arrow} size={16} weight={1.65} />
                )}
              </span>
            </a>
          ))}
        </nav>
      </Section>
      <Section title="Encontre uma aula">
        <Filter params={filters} facets={data.facets} />
      </Section>
      {filtered ? (
        <Results url={url} data={data} />
      ) : (
        <Section title="Cursos por disciplina">
          {!courses.length && (
            <p role="status">Nenhum curso encontrado nesta seleção.</p>
          )}
          <ul className="st-courses">
            {courses.map((course) => (
              <li key={course.id}>
                <a href={`/aulas/${course.slug}`} data-relief="">
                  <strong>{course.title}</strong>
                  <span>
                    {course.stageCount
                      ? `${course.stageCount} ${course.stageCount === 1 ? "etapa" : "etapas"} · `
                      : ""}
                    {`${course.count ?? 0} ${course.count === 1 ? "aula" : "aulas"}`}
                  </span>
                  <DrawIcon stroke={arrow} size={17} weight={1.65} />
                </a>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </>
  );
}

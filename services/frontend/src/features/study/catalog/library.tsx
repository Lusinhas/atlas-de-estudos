import { areas, type Collection } from "~/features/study/course";
import { Banner, Section, Trail } from "~/features/study/layout";
import { libraryFilters, updated } from "~/features/study/routing";
import { AtlasIcon, Illustration } from "~/ui/elements";
import { DrawIcon } from "~/ui/elements/symbols";
import { StudyObject } from "~/ui/sculpture";
import { Filter } from "./filter";
import { Results } from "./results";

const arrow = "M4 12h15 m-6-6 6 6-6 6";
const areaIcons: Record<string, string> = {
  humanas: "lesson",
  linguagens: "essay",
  matematica: "exam",
  natureza: "compass",
};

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
        visual={<StudyObject kind="shelf" />}
        description="Explore as áreas de conhecimento e escolha sua próxima leitura."
      />
      <Section title="Explore por área">
        <nav aria-label="Filtrar aulas por área" className="st-areas">
          {Object.entries(areas).map(([key, label]) => (
            <a
              key={key}
              data-area={key}
              aria-current={key === area ? "true" : undefined}
              href={updated(url, "area", key === area ? null : key)}
            >
              <div className="st-area-art" aria-hidden="true">
                <Illustration
                  as="div"
                  src={
                    "/art/sections/area-" +
                    key +
                    (["matematica", "natureza"].includes(key) ? ".webp" : ".png")
                  }
                />
                <AtlasIcon name={areaIcons[key] ?? "lesson"} size={26} />
              </div>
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
      <div className="st-library">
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
                  <a href={`/aulas/${course.slug}`}>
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
      </div>
    </>
  );
}

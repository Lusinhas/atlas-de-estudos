import { useLoaderData, useSearchParams } from "react-router";

import { areas, count, label, pageCount } from "@/application/data";
import { Empty, SearchForm, Select } from "@/application/data/controls";
import { isDirectory } from "@/application/data/navigation/directory";
import { Page, Pager, Section } from "@/ui";
import { FilterResults } from "@/ui/motion";
import { CourseDirectory } from "../curriculum";
import { AreaFilters } from "./areas";
import type { loader } from "./index";
import { LessonRows } from "./rows";

export default function Library() {
  const [params] = useSearchParams();
  const lessons = useLoaderData<typeof loader>();
  const { courses, kinds } = lessons.facets;

  const area = params.get("area")?.trim();
  const directory = area ? courses.filter((course) => course.area === area) : courses;

  return (
    <Page
      title="Biblioteca de aulas"
      description="Explore as áreas de conhecimento e escolha sua próxima leitura."
    >
      <AreaFilters />
      <Section title="Encontre uma aula">
        <SearchForm placeholder="Tema ou título da aula" submit="Buscar aulas">
          <Select
            name="curso"
            label="Disciplina"
            options={courses.map((item) => [item.slug, item.title])}
          />
          <Select
            name="tipos"
            label="Formato"
            options={kinds.map((item) => [item.kind, label(item.kind)])}
          />
          <Select name="area" label="Área" options={Object.entries(areas)} />
        </SearchForm>
      </Section>
      <FilterResults selection={params.toString()}>
        {isDirectory(params) ? (
          <CourseDirectory courses={directory} />
        ) : (
          <Section title={count(lessons.total, "aula", "aulas")}>
            <LessonRows items={lessons.items} />
            {!lessons.items.length && (
              <Empty text="Nenhuma aula encontrada. Experimente outro tema." />
            )}
            <Pager
              page={lessons.page}
              pageCount={pageCount(lessons)}
              total={lessons.total}
            />
          </Section>
        )}
      </FilterResults>
    </Page>
  );
}

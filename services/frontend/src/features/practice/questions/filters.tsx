import type { QuestionFacetsDto } from "@atlas/core";
import { useSearchParams } from "react-router";

import { areas, label } from "@/application/data";
import { SearchForm, Select } from "@/application/data/controls";
import { advanced, FilterCount } from "@/application/data/filters";
import { Disclosure, Icon } from "@/ui";

export function QuestionFilters({
  facets,
  types,
}: {
  facets: QuestionFacetsDto;
  types: string[];
}) {
  const [params] = useSearchParams();
  const selectedPhase = params.get("fases");
  const phaseOptions: [string, string][] = facets.phases.map(({ value }) => [
    value,
    value,
  ]);

  if (selectedPhase && !phaseOptions.some(([value]) => value === selectedPhase)) {
    phaseOptions.unshift([selectedPhase, selectedPhase]);
  }

  const applied = new URLSearchParams(params);
  applied.delete("tipos");

  if (types.length) {
    applied.set("tipos", types.join(","));
  }

  const initiallyOpen = advanced.some((name) => applied.get(name));
  const available = facets.kinds.filter((item) => item.kind !== "redacao");

  return (
    <SearchForm
      applied={applied}
      placeholder="Assunto, palavra do enunciado ou banca"
      submit="Buscar questões"
    >
      <Select
        name="instituicoes"
        label="Instituição"
        options={facets.institutions.map((item) => [item.slug, item.shortName])}
      />
      <Select
        name="anos"
        label="Ano"
        options={facets.years.map((item) => [String(item.year), String(item.year)])}
      />
      <Disclosure
        className="advancedFilters"
        title={
          <span className="filterTitle">
            <Icon name="filters" size={18} />
            Mais filtros <FilterCount />
          </span>
        }
        open={initiallyOpen}
      >
        <div className="filterFields">
          <Select name="areas" label="Área" options={Object.entries(areas)} />
          <Select
            name="assuntos"
            label="Assunto"
            options={facets.subjects.map((item) => [item.slug, item.name])}
          />
          <Select
            name="tipos"
            label="Tipo"
            selection={types.join(",")}
            options={[
              ...(types.length > 1
                ? [[types.join(","), types.map(label).join(" e ")] as [string, string]]
                : []),
              ...available.map(({ kind }): [string, string] => [kind, label(kind)]),
            ]}
          />
          <Select name="fases" label="Fase" options={phaseOptions} />
          <Select
            name="dificuldades"
            label="Dificuldade"
            options={facets.difficulties.map((item) => [
              item.difficulty,
              label(item.difficulty),
            ])}
          />
          <Select
            name="ordem"
            label="Ordenação"
            options={[
              ["recentes", "Mais recentes"],
              ["antigas", "Mais antigas"],
              ["dificuldade", "Dificuldade"],
            ]}
          />
          <Select
            name="comResolucao"
            label="Resolução"
            emptyLabel="Todas as questões"
            options={[["1", "Com resolução"]]}
          />
        </div>
      </Disclosure>
    </SearchForm>
  );
}

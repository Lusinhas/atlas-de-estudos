import { useSearchParams } from "react-router";
import type { InstitutionOption } from "@/application/data";

import { SearchForm, Select } from "@/application/data/controls";

export function PromptFilters({ institutions }: { institutions: InstitutionOption[] }) {
  const [query] = useSearchParams();

  return (
    <SearchForm placeholder="Tema da proposta" submit="Buscar propostas">
      <Select
        name="instituicoes"
        label="Instituição"
        options={institutions.map((item) => [item.slug, item.shortName])}
      />
      <label className="field">
        Ano
        <input
          name="anos"
          inputMode="numeric"
          pattern="[0-9]{4}"
          defaultValue={query.get("anos") ?? ""}
          placeholder="Todos os anos"
        />
      </label>
    </SearchForm>
  );
}

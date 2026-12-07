import type { Label } from "~/features/practice/transport";
import { clearState } from "~/ui/catalog/query";
import { FilterBar, Select } from "~/ui/practice";
import { facetOptions, fields, filterNames, orders, solved } from "./facets";

interface Props {
  url: URL;
  facets: Record<string, Label[]>;
}

export function Filters({ url, facets }: Props) {
  const get = (name: string) => url.searchParams.get(name);
  const selects = fields.map(([label, name, key], index) => (
    <Select
      key={key}
      label={label}
      name={name}
      initial={get(name)}
      empty={index < 2 ? "Todas" : undefined}
      options={facetOptions(key, facets[key])}
    />
  ));

  return (
    <FilterBar
      id="questoes"
      action="/questoes"
      placeholder="Assunto, enunciado ou banca"
      query={get("busca")}
      submit="Buscar questões"
      clear={clearState(url.searchParams, filterNames)}
      fields={selects.slice(0, 2)}
      more={
        <>
          {selects.slice(2)}
          <Select
            label="Resolução"
            name="comResolucao"
            empty="Todas as questões"
            initial={get("comResolucao")}
            options={solved}
          />
          <Select
            label="Ordenação"
            name="ordem"
            initial={get("ordem")}
            options={orders}
          />
        </>
      }
    />
  );
}

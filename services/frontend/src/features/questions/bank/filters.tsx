import type { ReactNode } from "react";
import type { Label } from "~/features/practice/transport";
import { clearState } from "~/ui/catalog/query";
import { AtlasIcon } from "~/ui/elements";
import { Field, Select } from "~/ui/practice";
import {
  facetOptions,
  fields,
  filterNames,
  orders,
  refinements,
  solved,
} from "./facets";

interface Props {
  url: URL;
  facets: Record<string, Label[]>;
}

export function Filters({ url, facets }: Props) {
  const get = (k: string) => url.searchParams.get(k);
  const selects = fields.map(([label, name, key]) => (
    <Select
      key={key}
      label={label}
      name={name}
      initial={get(name)}
      options={facetOptions(key, facets[key])}
    />
  ));

  return (
    <form action="/questoes" className="pr-toolbar" data-catalog-filter data-filters>
      <div className="pr-fields">
        <Field
          name="busca"
          label="Pesquisar"
          initial={get("busca")}
          placeholder="Assunto, palavra do enunciado ou banca"
        />
        {selects.slice(0, 2)}
        <div className="pr-actions">
          <button type="submit" className="button primary">
            Buscar questões
          </button>
          <a
            className="button quiet"
            href="/questoes"
            data-clear={clearState(url.searchParams, filterNames)}
          >
            Limpar filtros
          </a>
        </div>
      </div>
      <More url={url}>{selects.slice(2)}</More>
    </form>
  );
}

function More({ url, children }: { url: URL; children: ReactNode }) {
  const get = (k: string) => url.searchParams.get(k);
  const refined = fields.slice(2).some((f) => get(f[1]));

  return (
    <details
      className="disclosure pr-more"
      data-panel-colors
      open={refined || !!get("ordem") || !!get("comResolucao")}
    >
      <summary>
        <AtlasIcon name="adjust" size={16} />
        <span>Mais filtros</span>
        <small aria-hidden="true">{refinements}</small>
        <AtlasIcon name="down" size={16} />
      </summary>
      <div className="disclosure-content">
        <div className="pr-filter-grid">
          {children}
          <Select
            label="Ordenação"
            name="ordem"
            initial={get("ordem")}
            options={orders}
          />
          <Select
            label="Resolução"
            name="comResolucao"
            empty="Todas as questões"
            initial={get("comResolucao")}
            options={solved}
          />
        </div>
      </div>
    </details>
  );
}

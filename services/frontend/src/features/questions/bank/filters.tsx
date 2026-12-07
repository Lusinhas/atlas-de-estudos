import type { Label } from "~/features/practice/transport";
import { clearState } from "~/ui/catalog/query";
import { AtlasIcon } from "~/ui/elements";
import { Field, Select } from "~/ui/practice";
import { facetOptions, fields, filterNames, orders, solved } from "./facets";

export function Filters({
  url,
  facets,
}: {
  url: URL;
  facets: Record<string, Label[]>;
}) {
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
  const refined = fields.slice(2).some((f) => get(f[1]));

  return (
    <form
      action="/questoes"
      className="window pr-form pr-filter"
      data-catalog-filter
      data-filters
    >
      <div className="window-body">
        <div className="pr-fields">
          <Field
            name="busca"
            label="Pesquisar"
            initial={get("busca")}
            placeholder="Assunto, palavra do enunciado ou banca"
          />
          {selects.slice(0, 2)}
        </div>
        <details
          className="disclosure"
          data-panel-colors
          open={refined || !!get("ordem") || !!get("comResolucao")}
        >
          <summary>
            <AtlasIcon name="adjust" size={16} />
            Mais filtros
            <AtlasIcon name="down" size={16} />
          </summary>
          <div className="disclosure-content">
            <div className="pr-filter-grid">
              {selects.slice(2)}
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
    </form>
  );
}

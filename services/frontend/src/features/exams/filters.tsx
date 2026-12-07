import type { Institution } from "~/features/practice/transport";
import {
  clearInstitutions,
  clearState,
  selectedInstitutions,
} from "~/ui/catalog/query";
import { AtlasIcon } from "~/ui/elements";
import { Field } from "~/ui/practice";

export function Filters({ url, boards }: { url: URL; boards: Institution[] }) {
  const get = (name: string) => url.searchParams.get(name);
  const applied = clearState(url.searchParams, ["busca", "anos", "instituicoes"]);

  return (
    <form
      action="/provas"
      className="window pr-form pr-archive"
      data-catalog-filter
      data-filters
    >
      <div className="window-body">
        <Institutions url={url} items={boards} />
        <div className="pr-fields">
          <Field
            name="busca"
            label="Pesquisar"
            initial={get("busca")}
            placeholder="Título, edição ou caderno"
          />
          <Field
            label="Ano"
            name="anos"
            placeholder="Todos os anos"
            initial={get("anos")}
          />
          <div className="pr-actions">
            <button type="submit" className="button primary">
              Procurar provas
            </button>
            <a href="/provas" className="button quiet" data-clear={applied}>
              Limpar filtros
            </a>
          </div>
        </div>
      </div>
    </form>
  );
}

function Institutions({ url, items }: { url: URL; items: Institution[] }) {
  const selected = selectedInstitutions(url);
  const cleared = clearInstitutions(url);

  return (
    <fieldset className="pr-institution-group">
      <legend className="label">Filtrar por instituição</legend>
      {items.length ? (
        <div className="pr-institution-options">
          <a
            href={cleared.pathname + cleared.search}
            data-all-institutions
            aria-current={selected.size ? undefined : "true"}
          >
            Todas
          </a>
          {items.map((item) => (
            <label key={item.slug}>
              <input
                type="checkbox"
                name="instituicoes"
                value={item.slug}
                defaultChecked={selected.has(item.slug)}
              />
              <span className="pr-institution-mark" aria-hidden="true">
                <AtlasIcon name="check" size={16} />
              </span>
              {item.shortName || item.slug}
            </label>
          ))}
        </div>
      ) : (
        <span className="muted">Nenhuma instituição no acervo</span>
      )}
    </fieldset>
  );
}

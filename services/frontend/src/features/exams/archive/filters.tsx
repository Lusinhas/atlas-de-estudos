import type { Institution } from "~/features/practice/transport";
import {
  clearInstitutions,
  clearState,
  selectedInstitutions,
} from "~/ui/catalog/query";
import { Icon } from "~/ui/elements";
import { Field, FilterBar } from "~/ui/practice";

export function Filters({ url, boards }: { url: URL; boards: Institution[] }) {
  const get = (name: string) => url.searchParams.get(name);

  return (
    <FilterBar
      id="provas"
      action="/provas"
      placeholder="Título, edição ou caderno"
      query={get("busca")}
      submit="Buscar provas"
      clear={clearState(url.searchParams, ["busca", "anos", "instituicoes"])}
      fields={
        <Field
          label="Ano"
          name="anos"
          placeholder="Todos os anos"
          initial={get("anos")}
        />
      }
      more={<Institutions url={url} items={boards} />}
      moreTitle="Instituições"
    />
  );
}

function Institutions({ url, items }: { url: URL; items: Institution[] }) {
  const selected = selectedInstitutions(url);
  const cleared = clearInstitutions(url);

  return (
    <fieldset className="pr-boards">
      <legend className="visually-hidden">Filtrar por instituição</legend>
      {items.length ? (
        <div className="pr-board-options">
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
              <Icon name="check" size={16} />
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

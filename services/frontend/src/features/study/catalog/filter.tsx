import { areas, type Collection, kinds } from "~/features/study/course";

import { Icon } from "~/ui/elements";

export function Filter({ url, facets }: { url: URL; facets: Collection["facets"] }) {
  const fields = [
    ["Disciplina", "curso", facets.courses.map((c) => [c.slug, c.title])],
    ["Formato", "formato", facets.kinds.map((k) => [k.kind, kinds[k.kind]])],
    ["Área", "area", Object.entries(areas)],
  ] as [string, string, [string, string][]][];

  return (
    <form action="/aulas" className="st-form st-box">
      <label>
        Pesquisar
        <input
          type="search"
          name="busca"
          placeholder="Termo ou título da aula"
          defaultValue={url.searchParams.get("busca") ?? ""}
        />
      </label>
      {fields.map(([title, name, options]) => (
        <label key={name}>
          {title}
          <span className="pr-select">
            <select name={name} defaultValue={url.searchParams.get(name) ?? ""}>
              <option value="">Todas as opções</option>
              {options.map(([value, text]) => (
                <option key={value} value={value}>
                  {text}
                </option>
              ))}
            </select>
            <Icon name="down" size={16} />
          </span>
        </label>
      ))}
      <div className="st-filter-actions">
        <button type="submit" className="st-btn st-primary">
          Buscar aulas
        </button>
        <a
          className="st-btn"
          href="/aulas"
          data-applied={
            Array.from(url.searchParams.values()).some(Boolean) || undefined
          }
        >
          Limpar filtros
        </a>
      </div>
    </form>
  );
}

import { areas, type Collection, kinds } from "~/features/study/course";
import { clearState } from "~/ui/catalog/query";

export function Filter({
  params,
  facets,
}: {
  params: URLSearchParams;
  facets: Collection["facets"];
}) {
  const fields = [
    ["Disciplina", "curso", facets.courses.map((c) => [c.slug, c.title])],
    ["Formato", "formato", facets.kinds.map((k) => [k.kind, kinds[k.kind]])],
    ["Área", "area", Object.entries(areas)],
  ] as [string, string, [string, string][]][];

  return (
    <form action="/aulas" className="st-form st-box" data-filters>
      <label>
        Pesquisar
        <input
          type="search"
          name="busca"
          placeholder="Tema ou título da aula"
          defaultValue={params.get("busca") ?? ""}
        />
      </label>
      {fields.map(([title, name, options]) => (
        <label key={name}>
          {title}
          <span className="pr-select">
            <select name={name} defaultValue={params.get(name) ?? ""}>
              <option value="">Todas as opções</option>
              {options.map(([value, text]) => (
                <option key={value} value={value}>
                  {text}
                </option>
              ))}
            </select>
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.65}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m4 6 4 4 4-4" />
            </svg>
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
          data-clear={clearState(params, ["busca", ...fields.map(([, name]) => name)])}
        >
          Limpar filtros
        </a>
      </div>
    </form>
  );
}

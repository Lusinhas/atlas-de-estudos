import { areas, type Collection, kinds } from "~/features/study/course";
import { clearState } from "~/ui/catalog/query";
import { AtlasIcon } from "~/ui/elements";

type Field = [title: string, name: string, options: [string, string][]];

interface Props {
  params: URLSearchParams;
  facets: Collection["facets"];
}

export function Filter({ params, facets }: Props) {
  const fields: Field[] = [
    ["Disciplina", "curso", facets.courses.map((c) => [c.slug, c.title])],
    ["Formato", "formato", facets.kinds.map((k) => [k.kind, kinds[k.kind] ?? k.kind])],
    ["Área", "area", Object.entries(areas)],
  ];
  const names = ["busca", ...fields.map(([, name]) => name)];

  return (
    <form action="/aulas" className="panel st-filter" data-filters>
      <label className="st-search">
        <span className="label">Pesquisar</span>
        <input
          type="search"
          name="busca"
          placeholder="Tema ou título da aula"
          defaultValue={params.get("busca") ?? ""}
        />
      </label>
      {fields.map(([title, name, options]) => (
        <label key={name}>
          <span className="label">{title}</span>
          <select name={name} defaultValue={params.get(name) ?? ""}>
            <option value="">Todas as opções</option>
            {options.map(([value, text]) => (
              <option key={value} value={value}>
                {text}
              </option>
            ))}
          </select>
        </label>
      ))}
      <button type="submit" className="button primary">
        <AtlasIcon name="search" size={16} />
        Buscar aulas
      </button>
      <a className="button quiet" href="/aulas" data-clear={clearState(params, names)}>
        <AtlasIcon name="close" size={16} />
        Limpar filtros
      </a>
    </form>
  );
}

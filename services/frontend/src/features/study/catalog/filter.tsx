import { type Collection, kinds } from "~/features/study/course";
import { clearState } from "~/ui/catalog/query";
import { AtlasIcon } from "~/ui/elements";

type Field = [title: string, name: string, options: [string, string][]];

interface Props {
  params: URLSearchParams;
  facets: Collection["facets"];
}

export function Filter({ params, facets }: Props) {
  const area = params.get("area") ?? "";
  const known = !!area && facets.areas.some((facet) => facet.area === area);
  const fields: Field[] = [
    ["Disciplina", "curso", facets.courses.map((c) => [c.slug, c.title])],
    ["Formato", "formato", facets.kinds.map((k) => [k.kind, kinds[k.kind] ?? k.kind])],
  ];
  const names = ["busca", "area", ...fields.map(([, name]) => name)];

  return (
    <form action="/aulas" className="strip st-filter" data-filters>
      <label className="strip-field st-search">
        <span>Pesquisar</span>
        <input
          type="search"
          name="busca"
          placeholder="Tema ou título da aula"
          defaultValue={params.get("busca") ?? ""}
        />
      </label>
      {fields.map((field) => (
        <Choice key={field[1]} field={field} value={params.get(field[1]) ?? ""} />
      ))}
      {known && <input type="hidden" name="area" value={area} />}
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

function Choice({
  field: [title, name, options],
  value,
}: {
  field: Field;
  value: string;
}) {
  return (
    <label className="strip-field">
      <span>{title}</span>
      <select name={name} defaultValue={value}>
        <option value="">Todas as opções</option>
        {options.map(([option, text]) => (
          <option key={option} value={option}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );
}

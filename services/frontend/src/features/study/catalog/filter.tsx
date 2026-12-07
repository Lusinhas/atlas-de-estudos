import { type Collection, kinds } from "~/features/study/course";
import { clearState } from "~/ui/catalog/query";
import { Icon } from "~/ui/elements";
import { Areas } from "./areas";

type Facets = Collection["facets"];
type Field = [title: string, name: string, empty: string, options: [string, string][]];

interface Props {
  url: URL;
  params: URLSearchParams;
  facets: Facets;
  area: string;
}

interface ChoiceProps {
  field: Field;
  value: string;
}

const names = ["busca", "area", "curso", "formato"];

export function Filter({ url, params, facets, area }: Props) {
  const known = facets.areas.some((facet) => !!area && facet.area === area);

  return (
    <form action="/aulas" className="strip st-filter" data-filters data-catalog-filter>
      <Search value={params.get("busca") ?? ""} />
      {fields(facets).map((field) => (
        <Choice key={field[1]} field={field} value={params.get(field[1]) ?? ""} />
      ))}
      {known && <input type="hidden" name="area" value={area} />}
      <a className="button quiet" href="/aulas" data-clear={clearState(params, names)}>
        <Icon name="close" size={16} />
        Limpar filtros
      </a>
      <Areas url={url} facets={facets} active={area} />
    </form>
  );
}

function Search({ value }: { value: string }) {
  return (
    <div className="st-search">
      <label className="strip-field">
        <span>Pesquisar</span>
        <input
          type="search"
          name="busca"
          placeholder="Tema ou título da aula"
          defaultValue={value}
        />
      </label>
      <button type="submit" className="button primary">
        <Icon name="search" size={16} />
        <span>Buscar aulas</span>
      </button>
    </div>
  );
}

function fields(facets: Facets): Field[] {
  const courses = facets.courses.map(({ slug, title }): [string, string] => [
    slug,
    title,
  ]);
  const formats = facets.kinds.map(({ kind }): [string, string] => [
    kind,
    kinds[kind] ?? kind,
  ]);

  return [
    ["Disciplina", "curso", "Todas as disciplinas", courses],
    ["Formato", "formato", "Todos os formatos", formats],
  ];
}

function Choice({ field: [title, name, empty, options], value }: ChoiceProps) {
  return (
    <label className="strip-field st-choice">
      <span>{title}</span>
      <select name={name} defaultValue={value}>
        <option value="">{empty}</option>
        {options.map(([option, text]) => (
          <option key={option} value={option}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );
}

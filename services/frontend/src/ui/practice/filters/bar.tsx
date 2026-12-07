import type { ReactNode } from "react";
import { Icon } from "~/ui/elements";
import { Opener, Sheet } from "./sheet";

export interface BarProps {
  id: string;
  action: string;
  placeholder: string;
  query?: string | null;
  submit: string;
  clear: "active" | "empty";
  fields?: ReactNode;
  more?: ReactNode;
  moreTitle?: string;
}

export function FilterBar(props: BarProps) {
  const { id, action, placeholder, query, submit, clear } = props;
  const [verb, ...rest] = submit.split(" ");
  const sheet = props.fields || props.more;

  return (
    <form action={action} className="strip pr-filter" data-catalog-filter data-filters>
      <label className="strip-field pr-search">
        <span>Pesquisar</span>
        <input
          type="search"
          name="busca"
          placeholder={placeholder}
          defaultValue={query ?? ""}
        />
      </label>
      {sheet && <Sheet {...props} />}
      {sheet && <Opener target={`${id}-filtros`} label="Filtros" />}
      <button type="submit" className="button primary pr-filter-submit">
        <Icon name="search" size={16} />
        <span>
          {verb}
          {rest.length > 0 && <span className="pr-filter-noun"> {rest.join(" ")}</span>}
        </span>
      </button>
      <a className="button quiet pr-filter-clear" href={action} data-clear={clear}>
        <Icon name="close" size={16} />
        Limpar filtros
      </a>
    </form>
  );
}

import { Icon } from "~/ui/elements";
import { FilterBar } from "~/ui/filters";

interface SearchProps {
  action: string;
  term?: string;
  label: string;
  placeholder: string;
  total?: string;
}

interface PagesProps {
  page: number;
  count: number;
  label: string;
  link: (page: number) => string;
}

export function Search({ action, term, label, placeholder, total }: SearchProps) {
  const url = new URL(action, "https://atlas.local");

  if (term) {
    url.searchParams.set("busca", term);
  }

  return (
    <FilterBar
      id={`editor${action.replaceAll("/", "-")}`}
      action={action}
      url={url}
      placeholder={placeholder}
      facets={[]}
      label={label}
      total={total}
    />
  );
}

export function Pages({ page, count, label, link }: PagesProps) {
  if (page <= 1 && count <= page) {
    return null;
  }

  return (
    <nav className="editor-pages" aria-label={label}>
      {page > 1 && (
        <a className="button small" href={link(page - 1)} rel="prev">
          <Icon name="previous" size={16} />
          Anterior
        </a>
      )}
      <span>
        Página {page} de {Math.max(count, page)}
      </span>
      {count > page && (
        <a className="button small" href={link(page + 1)} rel="next">
          Próxima
          <Icon name="next" size={16} />
        </a>
      )}
    </nav>
  );
}

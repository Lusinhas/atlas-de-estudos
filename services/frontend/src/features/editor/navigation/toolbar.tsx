import { Field } from "~/features/editor/controls";
import { Icon } from "~/ui/elements";

interface SearchProps {
  action: string;
  term?: string;
  label: string;
  placeholder: string;
  submit: string;
}

interface PagesProps {
  page: number;
  count: number;
  label: string;
  link: (page: number) => string;
}

export function Search({ action, term, label, placeholder, submit }: SearchProps) {
  return (
    <search className="editor-search">
      <form method="get" action={action}>
        <Field
          label={label}
          name="busca"
          type="search"
          placeholder={placeholder}
          defaultValue={term}
        />
        <button type="submit" className="button">
          <Icon name="search" size={16} />
          {submit}
        </button>
      </form>
    </search>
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
          <Icon name="back" size={16} />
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

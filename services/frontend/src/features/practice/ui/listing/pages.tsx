import { formatCount } from "~/features/practice/ui/layout";
import { Icon } from "~/ui/elements";

interface Props {
  url: URL;
  total: number;
  page: number;
  pageSize: number;
}

export function Pages({ url, total, page, pageSize }: Props) {
  const last = Math.ceil(total / pageSize);
  if (last < 2) {
    return null;
  }

  function href(number: number) {
    const query = new URLSearchParams(url.search);
    query.set("pagina", String(number));
    return `${url.pathname}?${query}`;
  }
  const numbers = [...new Set([1, page - 1, page, page + 1, last])]
    .filter((n) => n > 0 && n <= last)
    .sort((a, b) => a - b);

  return (
    <nav className="pr-pager" aria-label="Paginação">
      <p>
        <strong>{formatCount(total)}</strong> resultados
      </p>
      {page > 1 ? (
        <a aria-label="Página anterior" href={href(page - 1)}>
          ‹
        </a>
      ) : (
        <button type="button" disabled aria-label="Página anterior">
          ‹
        </button>
      )}
      {numbers.map((n) => (
        <a
          key={n}
          href={href(n)}
          aria-current={page === n ? "page" : undefined}
          aria-label={`Página ${n} de ${last}`}
        >
          {n}
        </a>
      ))}
      {page < last ? (
        <a aria-label="Próxima página" href={href(page + 1)}>
          <Icon name="next" size={17} />
        </a>
      ) : (
        <button type="button" disabled aria-label="Próxima página">
          ›
        </button>
      )}
    </nav>
  );
}

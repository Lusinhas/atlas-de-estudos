import { Fragment } from "react";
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
      <div>
        <Direction previous href={page > 1 ? href(page - 1) : undefined} />
        {numbers.map((number, index) => (
          <Fragment key={number}>
            {index > 0 && number > numbers[index - 1] + 1 && (
              <span aria-hidden="true">…</span>
            )}
            <a
              href={href(number)}
              aria-current={page === number ? "page" : undefined}
              aria-label={`Página ${number} de ${last}`}
            >
              {number}
            </a>
          </Fragment>
        ))}
        <Direction href={page < last ? href(page + 1) : undefined} />
      </div>
    </nav>
  );
}

function Direction({ previous, href }: { previous?: boolean; href?: string }) {
  const label = previous ? "Página anterior" : "Próxima página";
  const icon = <Icon name="arrow" size={15} />;

  return href ? (
    <a aria-label={label} href={href} rel={previous ? "prev" : "next"}>
      {icon}
    </a>
  ) : (
    <button type="button" disabled aria-label={label} data-previous={previous}>
      {icon}
    </button>
  );
}

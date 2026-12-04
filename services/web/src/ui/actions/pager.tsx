import { Fragment } from "react";
import { Link, useSearchParams } from "react-router";

import { Icon } from "../symbols";

type Props = {
  page: number;
  pageCount: number;
  total?: number;
  controlsOnly?: boolean;
};

export function Pager({ page, pageCount, total, controlsOnly }: Props) {
  const [params] = useSearchParams();

  if (pageCount <= 1) {
    return null;
  }

  function href(number: number) {
    const query = new URLSearchParams(params);
    query.set("pagina", String(number));

    return `?${query}`;
  }

  const pages = [...new Set([1, page - 1, page, page + 1, pageCount])]
    .filter((value) => value >= 1 && value <= pageCount)
    .sort((a, b) => a - b);

  return (
    <nav className="pager" aria-label="Paginação">
      {!controlsOnly && (
        <p className="pagerStatus" aria-live="polite">
          {total !== undefined ? (
            <>
              <strong>{total.toLocaleString("pt-BR")}</strong> resultados
            </>
          ) : (
            "Páginas"
          )}
        </p>
      )}
      <div className="pagerPages">
        <PageStep to={page > 1 ? href(page - 1) : undefined} previous />
        {pages.map((number, i) => (
          <Fragment key={number}>
            {number - (pages[i - 1] ?? number) > 1 && <span aria-hidden="true">…</span>}
            <Link
              to={href(number)}
              data-neighbor={
                (number > 1 && number < pageCount && number !== page) || undefined
              }
              data-relief=""
              viewTransition
              aria-label={`Página ${number} de ${pageCount}`}
              aria-current={number === page ? "page" : undefined}
            >
              {number}
            </Link>
          </Fragment>
        ))}
        <PageStep to={page < pageCount ? href(page + 1) : undefined} />
      </div>
    </nav>
  );
}

function PageStep({ to, previous }: { to?: string; previous?: boolean }) {
  const text = previous ? "Página anterior" : "Próxima página";
  const icon = <Icon name={previous ? "back" : "arrow"} size={15} />;

  return to ? (
    <Link to={to} aria-label={text} data-relief="" viewTransition>
      {icon}
    </Link>
  ) : (
    <button type="button" disabled aria-label={text}>
      {icon}
    </button>
  );
}

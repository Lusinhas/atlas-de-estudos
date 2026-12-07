import { Fragment } from "react";
import { updated } from "~/features/study/routing";
import { pageWindow } from "~/ui/catalog/pagination";

interface Props {
  url: URL;
  page: number;
  last: number;
}

export function Pages({ url, page, last }: Props) {
  const visible =
    last <= 7
      ? Array.from({ length: last }, (_, index) => index + 1)
      : pageWindow(page, last);

  return (
    <nav className="st-paging" aria-label="Paginação">
      {visible.map((number, index) => (
        <Fragment key={number}>
          {index > 0 && number > visible[index - 1] + 1 && (
            <span aria-hidden="true">…</span>
          )}
          <a
            className="button small"
            aria-current={number === page ? "page" : undefined}
            aria-label={`Página ${number} de ${last}`}
            href={updated(url, "pagina", String(number))}
          >
            {number}
          </a>
        </Fragment>
      ))}
    </nav>
  );
}

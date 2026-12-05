import { Link, useSearchParams } from "react-router";
import {
  type Collection,
  caption,
  cover,
  firstText,
  identifier,
  integer,
  type RecordData,
  route,
  withSearch,
} from "../data";

export function Results({ items, type }: { items: RecordData[]; type: Collection }) {
  return (
    <div className="study-grid">
      {items.map((row, index) => (
        <Result
          key={identifier(row.id) || `${row.slug}-${index}`}
          row={row}
          type={type}
        />
      ))}
    </div>
  );
}

export function Result({ row, type }: { row: RecordData; type: Collection }) {
  const slug = firstText(row.slug);
  const fallback =
    type === "track" && /^[a-z0-9-]+$/.test(slug)
      ? `/art/tracks/${slug}.webp`
      : undefined;
  const image = cover(row, fallback);
  const summary = firstText(
    row.subtitle,
    row.excerpt,
    row.statementPreview,
    row.description,
    row.summary,
  );
  const title = firstText(
    row.title,
    row.name,
    type === "question" && row.number ? `Questão ${row.number}` : "",
    type === "exam" ? caption(row) : "",
  );
  const href = route(type, row);
  const info = caption(row);

  return (
    <article className="study-card">
      {image.url ? <img src={image.url} alt={image.alt} loading="lazy" /> : null}
      <div className="study-card-body">
        {info && info !== title ? <p className="study-meta">{info}</p> : null}
        <h3>{href ? <Link to={href}>{title || "Abrir conteúdo"}</Link> : title}</h3>
        {summary ? <p>{summary}</p> : null}
      </div>
    </article>
  );
}

export function Pagination({ data }: { data: RecordData }) {
  const [params] = useSearchParams();
  const page = Math.max(1, integer(data.page, 1));
  const size = Math.max(1, integer(data.pageSize, 24));
  const pages = Math.max(1, Math.ceil(integer(data.total) / size));

  if (pages < 2) {
    return null;
  }

  function link(next: number) {
    const query = new URLSearchParams(params);
    query.set("pagina", String(next));

    return withSearch("", query);
  }

  return (
    <nav className="study-pagination" aria-label="Paginação">
      {page > 1 ? <Link to={link(page - 1)}>Anterior</Link> : null}
      <span>
        Página {page} de {pages}
      </span>
      {page < pages ? <Link to={link(page + 1)}>Próxima</Link> : null}
    </nav>
  );
}

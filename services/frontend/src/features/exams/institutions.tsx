import type { Institution } from "~/features/practice/transport";

function institutionURL(url: URL, slug?: string) {
  const query = new URLSearchParams(url.search);
  query.delete("pagina");

  if (slug && query.get("instituicoes") !== slug) {
    query.set("instituicoes", slug);
  } else {
    query.delete("instituicoes");
  }

  return query.size ? `/provas?${query}` : "/provas";
}

export function Institutions({ url, items }: { url: URL; items: Institution[] }) {
  const selected = url.searchParams.get("instituicoes");

  return (
    <fieldset className="pr-institution-group" aria-labelledby="instituicao-provas">
      <div className="pr-institutions">
        <div className="pr-institution-label">
          <span id="instituicao-provas">Instituição</span>
          {items.length > 0 && (
            <span>
              {items.length} {items.length === 1 ? "banca" : "bancas"}
            </span>
          )}
        </div>
        {items.length ? (
          <div className="pr-institution-options" data-filter-links>
            <a href={institutionURL(url)} aria-current={!selected ? "true" : undefined}>
              Todas
            </a>
            {items.map((item) => (
              <a
                href={institutionURL(url, item.slug)}
                key={item.slug}
                aria-current={selected === item.slug ? "true" : undefined}
              >
                {item.shortName || item.slug}
              </a>
            ))}
          </div>
        ) : (
          <span className="pr-institution-empty">Nenhuma banca no acervo</span>
        )}
      </div>
    </fieldset>
  );
}

import type { Institution } from "~/features/practice/transport";
import { Icon } from "~/ui/elements";

function institutionURL(url: URL, slug: string) {
  const query = new URLSearchParams(url.search);
  query.delete("pagina");

  if (query.get("instituicoes") === slug) {
    query.delete("instituicoes");
  } else {
    query.set("instituicoes", slug);
  }

  return query.size ? `/provas?${query}` : "/provas";
}

export function Institutions({ url, items }: { url: URL; items: Institution[] }) {
  const selected = url.searchParams.get("instituicoes");
  const count = items.length;

  return (
    <section className="pr-boards" aria-labelledby="titulo-instituicoes">
      <div>
        <i>
          <Icon name="exam" size={20} />
        </i>
        <div>
          <h2 id="titulo-instituicoes">
            {count ? "Escolha uma instituição" : "Instituições"}
          </h2>
          <p>
            {count
              ? `${count} ${count === 1 ? "banca" : "bancas"} no acervo`
              : "Nenhuma banca no acervo"}
          </p>
        </div>
      </div>
      {count > 0 && (
        <nav aria-labelledby="titulo-instituicoes">
          {items.map((item) => (
            <a
              className="pr-button"
              key={item.slug}
              aria-current={selected === item.slug ? "true" : undefined}
              href={institutionURL(url, item.slug)}
            >
              <span>{item.shortName || item.slug}</span>
              <i aria-hidden="true">
                {selected === item.slug && <Icon name="check" size={12} />}
              </i>
            </a>
          ))}
        </nav>
      )}
    </section>
  );
}

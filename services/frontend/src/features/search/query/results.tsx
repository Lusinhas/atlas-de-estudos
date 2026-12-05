import { Icon, PageHeader } from "~/ui/elements";
import type { Api, PageProps } from "../../../application/routing";
import { Crumb } from "../../../ui/common";
import { type Result, search } from "./model";

export function loadSearch(url: URL, api: Api) {
  return search(url.searchParams.get("busca") ?? "", api, 12);
}

export function SearchPage({ url, data }: PageProps) {
  const term = new URL(url).searchParams.get("busca") ?? "";
  const results = data as Result[];

  return (
    <div className="wrap page search-page">
      <Crumb label="Busca" />
      <PageHeader
        title="Busca no acervo"
        image="/art/sections/search.png"
        description="Procure aulas, questões, propostas de redação e estratégias de prova."
      />
      <form className="panel search-tools" action="/busca">
        <label>
          Tema ou palavra
          <input
            name="busca"
            type="search"
            defaultValue={term}
            maxLength={160}
            required
            minLength={2}
          />
        </label>
        <button type="submit" className="button primary">
          Buscar no Atlas
        </button>
      </form>
      {term && (
        <p>
          {results.length
            ? `Mostrando ${results.length} resultados para “${term}”.`
            : `Nenhum resultado para “${term}”.`}
        </p>
      )}
      {[...new Set(results.map((item) => item.category))].map((category) => (
        <section key={category} className="result-group">
          <h2>{category}</h2>
          {category === "Questões" && (
            <a href={`/questoes?busca=${encodeURIComponent(term)}`}>
              Ver todas as questões
            </a>
          )}
          <div className="result-grid">
            {results
              .filter((r) => r.category === category)
              .map((r) => (
                <a key={r.href} className="result" href={r.href}>
                  <span>
                    <small>{r.meta.replace(/^Aula · /, "")}</small>
                    <strong>{r.title}</strong>
                  </span>
                  <Icon name="arrow" size={17} />
                </a>
              ))}
          </div>
        </section>
      ))}
    </div>
  );
}

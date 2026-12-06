import type { Api, PageProps } from "~/application/routing";
import { Crumb } from "~/ui/common";
import { AtlasIcon } from "~/ui/elements";
import { Groups } from "./groups";
import { pageLimit, type Result, search, starters } from "./model";

export function loadSearch(url: URL, api: Api) {
  return search(url.searchParams.get("busca") ?? "", api, pageLimit);
}

export function SearchPage({ url, data }: PageProps) {
  const term = new URL(url).searchParams.get("busca") ?? "";
  const results = data as Result[];
  const count = results.length;
  const unit = count === 1 ? "resultado" : "resultados";

  return (
    <div className="wrap page search-page">
      <Crumb label="Busca" />
      <div className="search-console">
        <header className="search-heading">
          <div>
            <h1>Busca no acervo</h1>
            <p>Procure aulas, questões, propostas de redação e estratégias de prova.</p>
          </div>
          <span className="search-emblem" aria-hidden="true">
            <AtlasIcon name="search" size={38} />
          </span>
        </header>
        <form className="search-tools" action="/busca">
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
            <AtlasIcon name="search" size={18} />
            Buscar no Atlas
          </button>
        </form>
      </div>
      <div className="search-body">
        {count ? (
          <>
            <p className="search-count" role="status">
              Mostrando {count} {unit} para “{term}”.
            </p>
            <Groups results={results} term={term} />
          </>
        ) : (
          <section className="search-start">
            <h2>{term ? "Nenhum resultado" : "Explore o acervo"}</h2>
            {term && <p role="status">Experimente outro tema ou palavra.</p>}
            <div className="search-shortcuts">
              {starters.map((item) => (
                <a href={item.href} key={item.href}>
                  <span className={`cue ${item.icon}`}>
                    <AtlasIcon name={item.icon} size={18} />
                  </span>
                  <span>{item.title}</span>
                  <AtlasIcon name="arrow" size={16} />
                </a>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

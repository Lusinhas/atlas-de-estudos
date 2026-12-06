import type { Api, PageProps } from "~/application/routing";
import { Crumb } from "~/ui/common";
import { PageHeader } from "~/ui/elements";
import { Groups } from "./groups";
import { pageLimit, type Result, search } from "./model";

export function loadSearch(url: URL, api: Api) {
  return search(url.searchParams.get("busca") ?? "", api, pageLimit);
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
      <div className="search-body">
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
            Buscar no Atlas
          </button>
        </form>
        {term && (
          <p>
            {results.length
              ? `Mostrando ${results.length} resultados para “${term}”.`
              : `Nenhum resultado para “${term}”. Experimente outro termo.`}
          </p>
        )}
        <Groups results={results} term={term} />
      </div>
    </div>
  );
}

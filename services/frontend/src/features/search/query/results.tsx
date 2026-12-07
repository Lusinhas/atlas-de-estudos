import type { Api, PageProps } from "~/application/routing";
import { Crumb } from "~/ui/common";
import { AtlasIcon, PageHeader } from "~/ui/elements";
import { Groups, Starters } from "./groups";
import { pageLimit, type Result, search } from "./model";

const summary = "Procure aulas, questões, propostas de redação e estratégias de prova.";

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
      <PageHeader
        eyebrow="Acervo completo"
        title="Busca no acervo"
        description={summary}
        image="/art/sections/search.png"
      />
      <div className="search-body">
        <search className="search-tools" aria-label="Pesquisar no acervo">
          <form action="/busca">
            <label className="label" htmlFor="search-term">
              Tema ou palavra
            </label>
            <div className="search-command">
              <AtlasIcon name="search" size={18} />
              <input
                id="search-term"
                name="busca"
                type="search"
                defaultValue={term}
                maxLength={160}
                required
                minLength={2}
                placeholder="Frações, revolução industrial, crase…"
              />
            </div>
            <button type="submit" className="button primary">
              Buscar no Atlas
            </button>
          </form>
        </search>
        {term && (
          <p
            className="search-status"
            role="status"
            data-found={count > 0 || undefined}
          >
            {count
              ? `Mostrando ${count} ${unit} para “${term}”.`
              : `Nenhum resultado para “${term}”. Experimente outro termo.`}
          </p>
        )}
        {count ? <Groups results={results} term={term} /> : <Starters />}
      </div>
    </div>
  );
}

import type { Api, PageProps } from "~/application/routing";
import { Icon, PageHeader } from "~/ui/elements";
import { Crumb } from "~/ui/page";
import { Groups, Starters } from "./groups";
import { pageLimit, type Result, search } from "./model";

const summary = "Procure aulas, questões, propostas de redação e estratégias de prova.";

export function loadSearch(url: URL, api: Api) {
  return search(url.searchParams.get("busca") ?? "", api, pageLimit);
}

export function SearchPage({ url, data }: PageProps) {
  const term = new URL(url).searchParams.get("busca") ?? "";
  const results = data as Result[];

  return (
    <div className="wrap page search-page">
      <Crumb trail={[{ label: "Busca no acervo" }]} />
      <PageHeader
        eyebrow="Acervo completo"
        title="Busca no acervo"
        description={summary}
        image="/art/sections/search.png"
      />
      <div className="search-body">
        <Tools term={term} count={results.length} />
        {results.length ? <Groups results={results} term={term} /> : <Starters />}
      </div>
    </div>
  );
}

function Tools({ term, count }: { term: string; count: number }) {
  const unit = count === 1 ? "resultado" : "resultados";

  return (
    <search className="search-tools" aria-label="Pesquisar no acervo">
      <form action="/busca" className="search-bar">
        <label htmlFor="search-term">Tema ou palavra</label>
        <span className="search-command">
          <Icon name="search" size={16} />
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
        </span>
        <button type="submit" className="button primary">
          Buscar no Atlas
        </button>
      </form>
      {term && (
        <p className="search-status" role="status" data-found={count > 0 || undefined}>
          {count
            ? `Mostrando ${count} ${unit} para “${term}”.`
            : `Nenhum resultado para “${term}”. Experimente outro termo.`}
        </p>
      )}
    </search>
  );
}

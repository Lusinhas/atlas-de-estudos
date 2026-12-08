import type { Api, PageProps } from "~/application/routing";
import {
  nameAreas,
  narrowed,
  pageLimit,
  type Result,
  search,
} from "~/features/search/data";
import { PageHeader } from "~/ui/elements";
import { Blank, Missing } from "./empty";
import { Filters } from "./filters";
import { Groups } from "./groups";

const summary = "Procure aulas, questões, propostas de redação e estratégias de prova.";

export async function loadSearch(url: URL, api: Api) {
  const results = await search(url.searchParams.get("busca") ?? "", api, pageLimit);

  return nameAreas(results, api);
}

export function SearchPage({ url, data }: PageProps) {
  const address = new URL(url);
  const term = (address.searchParams.get("busca") ?? "").trim();
  const results = data as Result[];
  const shown = narrowed(results, address);

  return (
    <div className="wrap page search-page">
      <PageHeader title="Busca no acervo" description={term ? undefined : summary}>
        {term && <Status term={term} count={shown.length} />}
      </PageHeader>
      {results.length > 0 && (
        <Filters url={address} results={results} total={shown.length} />
      )}
      {results.length > 0 ? (
        <Groups results={shown} term={term} />
      ) : term ? (
        <Missing />
      ) : (
        <Blank />
      )}
    </div>
  );
}

function Status({ term, count }: { term: string; count: number }) {
  const unit = count === 1 ? "resultado" : "resultados";

  return (
    <p className="search-status" role="status" data-found={count > 0 || undefined}>
      {count
        ? `Mostrando ${count} ${unit} para “${term}”.`
        : `Nenhum resultado para “${term}”. Experimente outro termo.`}
    </p>
  );
}

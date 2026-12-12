import type { Api, PageProps } from "~/application/routing";
import { narrowed, pageLimit, type Result, search } from "~/features/search/data";
import { PageHeader } from "~/ui/elements";
import { Blank, Filtered, Missing } from "./empty";
import { Filters } from "./filters";
import { Groups } from "./groups";

const summary = "Procure aulas, questões, propostas de redação e estratégias de prova.";

export async function loadSearch(url: URL, api: Api) {
  return search(url.searchParams.get("busca") ?? "", api, pageLimit);
}

export function SearchPage({ url, data }: PageProps) {
  const address = new URL(url);
  const term = (address.searchParams.get("busca") ?? "").trim();
  const results = data as Result[];
  const shown = narrowed(results, address);
  const filtered = results.length > 0 && !shown.length;

  return (
    <div className="wrap page search-page">
      <PageHeader
        cover="search"
        title="Busca no acervo"
        description={term ? undefined : summary}
      >
        {term && <Status term={term} count={shown.length} filtered={filtered} />}
      </PageHeader>
      {results.length > 0 && (
        <Filters url={address} results={results} total={shown.length} />
      )}
      {filtered ? (
        <Filtered term={term} total={results.length} />
      ) : shown.length ? (
        <Groups results={shown} term={term} />
      ) : term ? (
        <Missing />
      ) : (
        <Blank />
      )}
    </div>
  );
}

function Status({
  term,
  count,
  filtered,
}: {
  term: string;
  count: number;
  filtered: boolean;
}) {
  const unit = count === 1 ? "resultado" : "resultados";

  return (
    <p className="search-status" role="status">
      {count
        ? `Mostrando ${count} ${unit} para “${term}”.`
        : filtered
          ? `Nenhum resultado para “${term}” com os filtros atuais.`
          : `Nenhum resultado para “${term}”. Experimente outro termo.`}
    </p>
  );
}

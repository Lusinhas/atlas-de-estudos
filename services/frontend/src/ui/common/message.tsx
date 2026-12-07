import { PageHeader } from "~/ui/elements";
import { Crumb, type CrumbStep, type Way, Ways } from "~/ui/page";

const searching =
  "Procure aulas, questões, propostas de redação e estratégias de prova.";
const home: Way = ["/", "home", "Voltar ao início", "Abra a página inicial do Atlas."];

export function problemTitle(status: number, contextual: boolean) {
  if (status === 404) {
    return contextual ? "Conteúdo não encontrado" : "Página não encontrada";
  }

  return status >= 500 ? "O acervo está indisponível" : "Conteúdo indisponível";
}

export function Missing({
  status = 404,
  url,
  section,
}: {
  status?: number;
  url?: URL;
  section?: CrumbStep;
}) {
  const unknown = status === 404 && !section;
  const title = problemTitle(status, !!section);
  const message = unknown
    ? "Este endereço não corresponde a uma página do Atlas."
    : status === 404
      ? "Confira o endereço ou encontre o conteúdo pela busca."
      : "Houve uma falha ao carregar a página. Você pode tentar novamente.";

  return (
    <div className="wrap page missing" data-status={status}>
      <Crumb trail={section ? [section, { label: title }] : [{ label: title }]} />
      <PageHeader
        eyebrow={`Erro ${status}`}
        title={title}
        description={message}
        image={status >= 500 ? "/art/sections/sync.png" : "/art/sections/search.png"}
      />
      <Ways ways={ways(status >= 500 ? url : undefined, unknown)} />
    </div>
  );
}

function ways(retry: URL | undefined, unknown: boolean): Way[] {
  const search: Way = ["/busca", "search", "Buscar no Atlas", searching];
  const again: Way[] = retry
    ? [[retry.href, "refresh", "Tentar novamente", "Recarregue com os filtros em uso."]]
    : [];

  return unknown
    ? [home, ["/busca", "search", "Buscar no acervo", searching]]
    : [...again, search, home];
}

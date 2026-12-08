import { useSite } from "~/ui/brand";
import { PageHeader } from "~/ui/elements";
import { Crumb, type CrumbStep, type Way, Ways } from "~/ui/page";

const searching =
  "Procure aulas, questões, propostas de redação e estratégias de prova.";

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
  const { shortName } = useSite();
  const unknown = status === 404 && !section;
  const title = problemTitle(status, !!section);
  const message = unknown
    ? `Este endereço não corresponde a uma página do ${shortName}.`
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
        icon={status >= 500 ? "signpost" : "magnifier"}
      />
      <Ways ways={ways(shortName, status >= 500 ? url : undefined, unknown)} />
    </div>
  );
}

function ways(name: string, retry: URL | undefined, unknown: boolean): Way[] {
  const home: Way = [
    "/",
    "home",
    "Voltar ao início",
    `Abra a página inicial do ${name}.`,
  ];
  const search: Way = ["/busca", "search", `Buscar no ${name}`, searching];
  const again: Way[] = retry
    ? [[retry.href, "refresh", "Tentar novamente", "Recarregue com os filtros em uso."]]
    : [];

  return unknown
    ? [home, ["/busca", "search", "Buscar no acervo", searching]]
    : [...again, search, home];
}

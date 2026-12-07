import { Icon, PageHeader } from "~/ui/elements";

interface CrumbTarget {
  label: string;
  href?: string;
}

type Way = [href: string, icon: string, title: string, text: string];

const searching =
  "Procure aulas, questões, propostas de redação e estratégias de prova.";
const home: Way = ["/", "home", "Voltar ao início", "Abra a página inicial do Atlas."];

export function Crumb({ label, href }: CrumbTarget) {
  return (
    <nav className="crumb" aria-label="Caminho da página">
      <a href="/">Início</a>
      <span aria-hidden="true">/</span>
      {href ? <a href={href}>{label}</a> : <span>{label}</span>}
    </nav>
  );
}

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
  section?: CrumbTarget;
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
      <Crumb {...(section ?? { label: title })} />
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

function Ways({ ways }: { ways: Way[] }) {
  return (
    <nav className="missing-ways" aria-labelledby="missing-heading">
      <h2 id="missing-heading">Como continuar</h2>
      <ul>
        {ways.map((way, index) => (
          <Link key={way[0]} way={way} id={`missing-way-${index}`} />
        ))}
      </ul>
    </nav>
  );
}

function Link({ way: [href, icon, title, text], id }: { way: Way; id: string }) {
  return (
    <li>
      <a href={href} aria-labelledby={id} aria-describedby={`${id}-text`}>
        <Icon name={icon} size={16} />
        <span>
          <strong id={id}>{title}</strong>
          <small id={`${id}-text`}>{text}</small>
        </span>
        <Icon name="arrow" size={16} />
      </a>
    </li>
  );
}

import { ButtonLink } from "~/ui/elements";

interface CrumbTarget {
  label: string;
  href?: string;
}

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
  const retry = status >= 500 ? url : undefined;
  const unknown = status === 404 && !section;
  const editorial = section?.href === "/admin";
  const title = problemTitle(status, !!section);
  const missing = unknown
    ? "Este endereço não corresponde a uma página do Atlas."
    : editorial
      ? "Confira o endereço ou volte à área editorial."
      : "Confira o endereço ou encontre o conteúdo pela busca.";
  const message =
    status === 404
      ? missing
      : "Houve uma falha ao carregar a página. Você pode tentar novamente.";
  const search = (
    <ButtonLink href="/busca" primary={status === 404 && !unknown}>
      {unknown ? "Buscar no acervo" : "Buscar no Atlas"}
    </ButtonLink>
  );

  return (
    <div className="wrap page">
      <Crumb {...(section ?? { label: title })} />
      <header className="hero missing">
        <div className="hero-copy">
          <h1>{title}</h1>
          <p>{message}</p>
          <div className="actions">
            {retry && (
              <ButtonLink href={retry.href} primary>
                Tentar novamente
              </ButtonLink>
            )}
            {!editorial && !unknown && search}
            <ButtonLink
              href={editorial ? "/admin" : "/"}
              primary={unknown || (editorial && !retry)}
            >
              {editorial ? "Voltar à área editorial" : "Voltar ao início"}
            </ButtonLink>
            {unknown && search}
          </div>
        </div>
      </header>
    </div>
  );
}

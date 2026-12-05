import { ButtonLink } from "~/ui/elements";

export function Crumb({ label }: { label: string }) {
  return (
    <nav className="crumb" aria-label="Caminho da página">
      <a href="/">Início</a>
      <span aria-hidden="true">/</span>
      <span>{label}</span>
    </nav>
  );
}

export function Missing({ status = 404 }: { status?: number }) {
  const missing = status === 404;
  const title = missing ? "Página não encontrada" : "Conteúdo indisponível";
  const message = missing
    ? "Este endereço não corresponde a uma página do Atlas."
    : "Não foi possível abrir este conteúdo. Tente novamente em instantes.";

  return (
    <div className="wrap page">
      <Crumb label={title} />
      <header className="hero missing">
        <div className="hero-copy">
          <h1>{title}</h1>
          <p>{message}</p>
          <div className="actions">
            <ButtonLink href="/" primary>
              Voltar ao início
            </ButtonLink>
            <ButtonLink href="/busca">Buscar no acervo</ButtonLink>
          </div>
        </div>
      </header>
    </div>
  );
}

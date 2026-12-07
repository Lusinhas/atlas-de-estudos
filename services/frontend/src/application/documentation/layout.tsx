import { StyleSheets } from "~/application/server/preload";
import { Brand, Crumb } from "~/ui/common";
import { Icon, PageHeader } from "~/ui/elements";
import { Links } from "~/ui/header";

const summary = "Consulte as operações públicas de leitura e prática do acervo.";

export function Layout({ restricted }: { restricted: boolean }) {
  return (
    <html lang="pt-BR" className="dark-mode" data-session={restricted ? "" : undefined}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="color-scheme" content="dark" />
        <title>Documentação da API · Atlas de Estudos</title>
        <link rel="icon" href="/favicon.svg" />
        <link rel="stylesheet" href="/api/docs/swagger-ui.css" />
        <StyleSheets view="documentation" />
        <script defer src="/api/docs/swagger-ui-bundle.js" />
        <script defer src="/api/docs/viewer.js" />
      </head>
      <body>
        <a className="skip" href="#conteudo">
          Ir para o conteúdo
        </a>
        <div id="atlas">
          <Masthead />
          <main id="conteudo" className="wrap page api-docs" tabIndex={-1}>
            <Crumb label="Documentação da API" />
            <PageHeader
              eyebrow="Integração"
              title="Documentação da API"
              description={summary}
            >
              <div className="actions">
                <a className="button" href="/api/openapi.json">
                  <Icon name="externalFile" size={16} />
                  OpenAPI em JSON
                </a>
              </div>
            </PageHeader>
            <div id="swagger-ui" />
            <noscript>
              <p className="panel">
                Consulte a especificação pelo link OpenAPI em JSON.
              </p>
            </noscript>
          </main>
        </div>
      </body>
    </html>
  );
}

function Masthead() {
  return (
    <header className="mast">
      <div className="wrap mast-bar api-docs-mast">
        <Brand />
        <search className="global-search">
          <a className="finder finder-login" href="/busca">
            <Icon name="search" size={16} />
            Buscar no acervo
          </a>
        </search>
        <details className="mast-menu">
          <summary>
            <span className="menu-open">
              <Icon name="menu" size={16} />
              Menu
            </span>
            <span className="menu-close">
              <Icon name="close" size={16} />
              Fechar
            </span>
          </summary>
        </details>
      </div>
      <nav aria-label="Seções de estudo" className="sections">
        <div className="wrap sections-sheet">
          <div className="sections-rail">
            <Links path="/api/docs" />
          </div>
        </div>
      </nav>
    </header>
  );
}

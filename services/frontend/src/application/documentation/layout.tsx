import { Brand } from "~/ui/common";
import { ButtonLink, PageHeader } from "~/ui/elements";
import { Links } from "~/ui/header/links";

export function Layout({ restricted }: { restricted: boolean }) {
  return (
    <html lang="pt-BR" data-session={restricted ? "" : undefined}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Documentação da API · Atlas de Estudos</title>
        <link rel="icon" href="/favicon.svg" />
        <link rel="stylesheet" href="/api/docs/swagger-ui.css" />
        <link rel="stylesheet" href="/app.css" />
        <script defer src="/api/docs/swagger-ui-bundle.js" />
        <script defer src="/api/docs/viewer.js" />
      </head>
      <body>
        <a className="skip" href="#conteudo">
          Ir para o conteúdo
        </a>
        <header className="mast">
          <div className="wrap api-docs-mast">
            <Brand />
            <ButtonLink href="/api/openapi.json">OpenAPI em JSON</ButtonLink>
          </div>
          <nav aria-label="Seções de estudo" className="sections">
            <div className="wrap">
              <Links path="/api/docs" />
            </div>
          </nav>
        </header>
        <main id="conteudo" className="wrap page api-docs" tabIndex={-1}>
          <PageHeader title="Documentação da API" />
          <div id="swagger-ui" />
          <noscript>
            <p className="panel">Consulte a especificação pelo link OpenAPI em JSON.</p>
          </noscript>
        </main>
      </body>
    </html>
  );
}

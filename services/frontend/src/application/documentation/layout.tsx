import { AtlasIcon, ButtonLink } from "~/ui/elements";
import { Header } from "~/ui/header";

export function Layout({ restricted }: { restricted: boolean }) {
  return (
    <html className="dark-mode" lang="pt-BR" data-session={restricted ? "" : undefined}>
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
        <Header url={new URL("https://atlas.local/api/docs")} editorial={false} />
        <main id="conteudo" className="wrap page api-docs" tabIndex={-1}>
          <header className="api-docs-banner">
            <h1>Documentação da API</h1>
            <ButtonLink href="/api/openapi.json">
              <AtlasIcon name="exam" size={19} />
              OpenAPI em JSON
            </ButtonLink>
          </header>
          <div id="swagger-ui" />
          <noscript>
            <p className="panel">Consulte a especificação pelo link OpenAPI em JSON.</p>
          </noscript>
        </main>
      </body>
    </html>
  );
}

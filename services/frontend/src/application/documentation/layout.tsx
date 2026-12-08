import { StyleSheets } from "~/application/server/head";
import { Icon, PageHeader } from "~/ui/elements";
import { Footer } from "~/ui/footer";
import { Header } from "~/ui/header";
import { Crumb } from "~/ui/page";

const summary = "Consulte as operações públicas de leitura e prática do acervo.";
const address = new URL("https://atlas.local/api/docs");

export function Layout({ restricted }: { restricted: boolean }) {
  return (
    <html
      lang="pt-BR"
      className="dark-mode"
      data-theme="dark"
      data-session={restricted ? "" : undefined}
    >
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
          <Header
            url={address}
            viewer={{
              signedIn: restricted,
              staff: false,
              restricted,
              registration: false,
            }}
          />
          <main id="conteudo" tabIndex={-1}>
            <Reference />
          </main>
          <Footer path={address.pathname} />
        </div>
      </body>
    </html>
  );
}

function Reference() {
  return (
    <div className="wrap page api-docs">
      <Crumb trail={[{ label: "Documentação da API" }]} />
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
        <p className="panel">Consulte a especificação pelo link OpenAPI em JSON.</p>
      </noscript>
    </div>
  );
}

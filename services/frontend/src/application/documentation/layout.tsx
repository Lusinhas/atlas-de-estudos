import { Scheme, StyleSheets } from "~/application/server/head";
import type { Theme } from "~/ui/appearance";
import { BrandHead, type Site, SiteProvider } from "~/ui/brand";
import { Icon, PageHeader } from "~/ui/elements";
import { Header } from "~/ui/header";
import { Crumb } from "~/ui/page";

const summary = "Consulte as operações públicas de leitura e prática do acervo.";
const address = new URL("https://atlas.local/api/docs");

interface LayoutProps {
  restricted: boolean;
  theme: Theme;
  site: Site;
}

export function Layout({ restricted, theme, site }: LayoutProps) {
  return (
    <html
      lang="pt-BR"
      data-theme={theme === "system" ? undefined : theme}
      data-session={restricted ? "" : undefined}
    >
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Scheme theme={theme} />
        <title>{`Documentação da API · ${site.name}`}</title>
        <BrandHead site={site} />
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
          <SiteProvider site={site}>
            <Header
              url={address}
              viewer={{
                signedIn: restricted,
                staff: false,
                editorial: !restricted,
                restricted,
                registration: false,
              }}
            />
          </SiteProvider>
          <main id="conteudo" tabIndex={-1}>
            <Reference />
          </main>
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

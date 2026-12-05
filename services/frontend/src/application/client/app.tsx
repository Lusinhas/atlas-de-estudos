import { route, type Snapshot } from "~/application/routing";
import { Footer, Header, Missing } from "~/ui";

export function Atlas({ page }: { page: Snapshot }) {
  const url = new URL(page.url);
  const { Page } = route(url.pathname);

  return (
    <>
      <a className="skip" href="#conteudo">
        Ir para o conteúdo
      </a>
      <Header url={url} />
      <main id="conteudo" tabIndex={-1}>
        {page.status >= 400 ? (
          <Missing status={page.status} />
        ) : (
          <Page url={page.url} data={page.data} />
        )}
      </main>
      <Footer path={url.pathname} />
    </>
  );
}

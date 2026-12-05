import { route, type Snapshot } from "~/application/routing";
import { readerPath } from "~/features/notebook/worker/policy";
import { Footer, Header, Missing } from "~/ui";

export function Atlas({ page }: { page: Snapshot }) {
  const url = new URL(page.url);
  const { Page } = route(url.pathname);
  const skip = (
    <a className="skip" href="#conteudo">
      Ir para o conteúdo
    </a>
  );
  const screen = <Page url={page.url} data={page.data} />;

  if (url.pathname === readerPath && page.status < 400) {
    return (
      <>
        {skip}
        {screen}
      </>
    );
  }

  return (
    <>
      {skip}
      <Header url={url} />
      <main id="conteudo" tabIndex={-1}>
        {page.status >= 400 ? <Missing status={page.status} /> : screen}
      </main>
      <Footer path={url.pathname} />
    </>
  );
}

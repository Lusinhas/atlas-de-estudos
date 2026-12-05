import type { ReactNode } from "react";
import type { Snapshot } from "~/application/routing";
import { readerPath } from "~/features/notebook/worker/policy";
import { Footer, Header, Missing } from "~/ui";

export function Atlas({ page, screen }: { page: Snapshot; screen?: ReactNode }) {
  const url = new URL(page.url);
  const skip = (
    <a className="skip" href="#conteudo">
      Ir para o conteúdo
    </a>
  );

  if (
    url.pathname === readerPath &&
    page.status < 400 &&
    !page.student?.restricted &&
    !page.student?.id
  ) {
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
      <Header
        url={url}
        editorial={!page.student?.restricted || page.student.editorial}
        locked={!!page.student?.restricted && !page.student.id}
      />
      <main id="conteudo" tabIndex={-1}>
        {page.status >= 400 ? <Missing status={page.status} /> : screen}
      </main>
      <Footer
        path={url.pathname}
        signedIn={!!page.student?.id}
        editorial={!!page.student?.editorial}
      />
    </>
  );
}

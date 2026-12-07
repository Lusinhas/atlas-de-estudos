import type { ReactNode } from "react";
import type { Snapshot } from "~/application/routing";
import { readerPath } from "~/features/notebook/worker/policy";
import { Header, Missing, PublicBar, sectionLink } from "~/ui";
import { Footer } from "~/ui/footer";

export function Atlas({ page, screen }: { page: Snapshot; screen?: ReactNode }) {
  const url = new URL(page.url);
  const skip = (
    <a className="skip" href="#conteudo">
      Ir para o conteúdo
    </a>
  );
  const content = (
    <main id="conteudo" tabIndex={-1}>
      {page.status >= 400 ? (
        <Missing status={page.status} url={url} section={sectionLink(url.pathname)} />
      ) : (
        screen
      )}
    </main>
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

  const locked = !!page.student?.restricted && !page.student.id;

  if (locked) {
    return (
      <>
        {skip}
        <PublicBar
          registration={page.student?.registrationOpen}
          sections={!page.landing && url.pathname !== "/"}
        />
        {content}
        <Footer path={url.pathname} />
      </>
    );
  }

  return (
    <>
      {skip}
      <Header
        url={url}
        editorial={!page.student?.restricted || page.student.editorial}
        signedIn={!!page.student?.id}
        collapsed={page.menu === "collapsed"}
      />
      {content}
      <Footer path={url.pathname} />
    </>
  );
}

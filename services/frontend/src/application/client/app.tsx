import type { ReactNode } from "react";
import type { Snapshot } from "~/application/routing";
import { settingsMenu } from "~/application/routing/settings";
import { readerPath } from "~/features/notebook/worker/policy";
import { Header, Missing, PublicBar, sectionLink } from "~/ui";
import { SiteProvider } from "~/ui/brand";
import { type SettingsAccount, staffAccount } from "~/ui/settings";

interface AtlasProps {
  page: Snapshot;
  screen?: ReactNode;
}

export function Atlas({ page, screen }: AtlasProps) {
  return (
    <SiteProvider site={page.site}>
      <Frame page={page} screen={screen} />
    </SiteProvider>
  );
}

function Frame({ page, screen }: AtlasProps) {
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
          entry={url.searchParams.has("conta") || url.pathname !== "/"}
          registration={page.student?.registrationOpen}
          sections={!page.landing && url.pathname !== "/"}
        />
        {content}
      </>
    );
  }

  const settings = settingsMenu(url.pathname, page.student, page.data);

  return (
    <>
      {skip}
      <Header
        url={url}
        viewer={viewerOf(page, settings?.account)}
        collapsed={page.menu === "collapsed"}
        settings={settings}
      />
      {content}
    </>
  );
}

function viewerOf({ student, team: staff }: Snapshot, account?: SettingsAccount) {
  const session =
    staff === undefined ? undefined : staffAccount(staff, { outside: true });
  const team = student?.id ? undefined : (account ?? session);

  return {
    signedIn: !!student?.id || !!team,
    name: student?.name ?? team?.name,
    staff: !!student?.editorial || !!team,
    editorial: !student?.restricted || !!student?.editorial,
    restricted: !!student?.restricted,
    registration: !!student?.registrationOpen,
    team,
  };
}

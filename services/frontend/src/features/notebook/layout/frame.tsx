import type { ReactNode } from "react";
import { SyncNotice } from "~/features/sync/status";
import { PageHeader } from "~/ui/elements";
import { Crumb } from "~/ui/page";
import { SettingsPage } from "~/ui/settings";
import { pages } from "./pages";

const quiet = "/caderno/sincronizacao";

type Props = {
  path: string;
  actions?: ReactNode;
  guest?: boolean;
  children: ReactNode;
};

export function Frame({ path, actions, guest = false, children }: Props) {
  const { title, description } = pages[path];

  if (guest) {
    return (
      <>
        <Crumb trail={[{ label: title }]} />
        <PageHeader cover="notebook" area="notebook" title={title} actions={actions} />
        <div className="nb-main">{children}</div>
      </>
    );
  }

  return (
    <SettingsPage title={title} description={description} actions={actions}>
      {path !== quiet && <SyncNotice />}
      <div className="nb-main">{children}</div>
    </SettingsPage>
  );
}

import type { ReactNode } from "react";
import { SyncStatus } from "~/features/notebook/live/status";
import { PageHeader } from "~/ui/elements";
import { Crumb } from "~/ui/page";
import { pages } from "./pages";
import { Tabs } from "./tabs";

type Props = {
  path: string;
  actions?: ReactNode;
  guest?: boolean;
  children: ReactNode;
};

export function Frame({ path, actions, guest = false, children }: Props) {
  return (
    <>
      <Head path={path} actions={actions} guest={guest} />
      {!guest && <Tabs path={path} />}
      <div className="nb-main">{children}</div>
    </>
  );
}

type HeadProps = { path: string; actions?: ReactNode; guest: boolean };

function Head({ path, actions, guest }: HeadProps) {
  const { title, meta } = pages[path];
  const trail =
    path === "/caderno" || guest ? [] : [{ label: "Meu caderno", href: "/caderno" }];

  return (
    <>
      <Crumb trail={[...trail, { label: title }]} />
      <PageHeader area="notebook" title={title} actions={actions}>
        <p className="masthead-meta nb-head-meta">
          {meta.map((item) => (
            <span key={item}>{item}</span>
          ))}
          {!guest && <SyncStatus />}
        </p>
      </PageHeader>
    </>
  );
}

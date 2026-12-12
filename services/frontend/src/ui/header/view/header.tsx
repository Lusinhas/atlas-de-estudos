import { Finder } from "~/features/search/finder";
import { Brand, useSite } from "~/ui/brand";
import { Icon } from "~/ui/elements";
import type { Viewer } from "~/ui/header/account";
import { Side } from "~/ui/header/side";
import type { SettingsMenu } from "~/ui/settings";
import { Links } from "./links";
import { Connection, Preferences } from "./status";

interface HeaderProps {
  url: URL;
  viewer: Viewer;
  collapsed?: boolean;
  settings?: SettingsMenu;
}

export function Header(props: HeaderProps) {
  const { url, viewer } = props;
  const { shortName } = useSite();
  const path = url.pathname;

  return (
    <>
      <header className="mast">
        <div className="mast-bar">
          <div className="mast-start">
            <button
              type="button"
              className="mast-icon side-collapse"
              aria-controls="secoes"
              aria-expanded={!props.collapsed}
              aria-label="Recolher menu"
              data-tip="Recolher menu"
              data-side-toggle=""
            >
              <Icon name="menu" size={20} />
            </button>
            <button
              type="button"
              className="mast-icon side-drawer"
              popoverTarget="secoes"
              aria-label="Abrir menu"
              data-tip="Abrir menu"
            >
              <Icon name="menu" size={20} />
            </button>
            <Brand />
          </div>
          <search id="busca-global" className="global-search" popover="auto">
            <Finder initial={initial(url)} />
          </search>
          <div className="mast-end">
            <Connection />
            <button
              type="button"
              className="mast-icon search-open"
              popoverTarget="busca-global"
              aria-label={`Buscar no ${shortName}`}
            >
              <Icon name="search" size={20} />
            </button>
            <nav
              className="mast-tools"
              aria-label="Atalhos pessoais"
              data-marks="tools"
            >
              <Links path={path} access={access(viewer)} />
            </nav>
            {!viewer.signedIn && <Preferences />}
          </div>
        </div>
      </header>
      <Side url={url} viewer={viewer} settings={props.settings} />
    </>
  );
}

function initial(url: URL) {
  return url.pathname === "/busca" ? (url.searchParams.get("busca") ?? "") : "";
}

function access(viewer: Viewer) {
  if (viewer.team) {
    return undefined;
  }

  return viewer.signedIn ? "account" : "login";
}

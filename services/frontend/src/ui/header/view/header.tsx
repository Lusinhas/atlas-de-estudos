import { Finder } from "~/features/search/finder";
import { Brand } from "~/ui/common";
import { Icon } from "~/ui/elements";
import { Account, Links } from "./links";
import { Side } from "./side";
import { Connection, Preferences } from "./status";

interface HeaderProps {
  url: URL;
  editorial?: boolean;
  locked?: boolean;
  signedIn?: boolean;
  collapsed?: boolean;
}

export function Header(props: HeaderProps) {
  const { url, editorial = true, locked = false, signedIn = false } = props;
  const path = url.pathname;
  const account = signedIn ? "account" : locked ? "login" : undefined;

  return (
    <>
      <header className="mast">
        <div className="mast-bar">
          <div className="mast-start">
            <Toggles collapsed={!!props.collapsed} />
            <Brand />
            <Connection />
          </div>
          <search id="busca-global" className="global-search" popover="auto">
            {locked ? <Locked /> : <Finder initial={initial(url)} />}
          </search>
          <div className="mast-end">
            <button
              type="button"
              className="mast-icon search-open"
              popoverTarget="busca-global"
              aria-label="Buscar no Atlas"
            >
              <Icon name="search" size={20} />
            </button>
            <nav
              className="mast-tools"
              aria-label="Atalhos pessoais"
              data-marks="tools"
            >
              <Links path={path} account={account} />
            </nav>
            <Preferences />
            <Account path={path} account={account} editorial={editorial} />
          </div>
        </div>
      </header>
      <Side path={path} account={account} editorial={editorial} />
    </>
  );
}

function Toggles({ collapsed }: { collapsed: boolean }) {
  return (
    <>
      <button
        type="button"
        className="mast-icon side-collapse"
        aria-controls="secoes"
        aria-expanded={!collapsed}
        data-side-toggle=""
      >
        <Icon name="menu" size={20} />
        <span className="swap visually-hidden">
          <span className="side-close">Recolher menu</span>
          <span className="side-open">Expandir menu</span>
        </span>
      </button>
      <button type="button" className="mast-icon side-drawer" popoverTarget="secoes">
        <Icon name="menu" size={20} />
        <span className="mast-icon-label">Menu</span>
      </button>
    </>
  );
}

function Locked() {
  return (
    <a className="finder finder-login" href="/busca">
      <Icon name="search" size={16} />
      Entre para pesquisar no acervo
    </a>
  );
}

function initial(url: URL) {
  return url.pathname === "/busca" ? (url.searchParams.get("busca") ?? "") : "";
}

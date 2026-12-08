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
      <Side path={path} viewer={viewer} settings={props.settings} />
    </>
  );
}

interface PublicBarProps {
  registration?: boolean;
  entry?: boolean;
  sections?: boolean;
}

const links: ReadonlyArray<readonly [string, string]> = [
  ["/aulas", "Aulas"],
  ["/questoes", "Questões"],
  ["/provas", "Provas"],
  ["/redacoes", "Redações"],
  ["/treinos", "Treinos"],
];

const anchors: ReadonlyArray<readonly [string, string]> = [
  ["/#plataforma", "Como funciona"],
  ["/#sobre-o-atlas", "Perguntas frequentes"],
];

export function PublicBar(props: PublicBarProps) {
  const { registration = false, sections = false, entry = false } = props;
  const { shortName } = useSite();

  return (
    <header className="mast mast-public">
      <div className="wrap mast-bar">
        <div className="mast-start">
          <Brand />
        </div>
        <nav className="mast-public-links" aria-label={`Seções do ${shortName}`}>
          {(sections ? links : anchors).map(([href, label]) => (
            <a className="mast-link" href={href} key={href}>
              {label}
            </a>
          ))}
        </nav>
        <div className="mast-end">
          <Preferences />
          {registration && !entry && (
            <a className="button quiet" href="/?conta=cadastro">
              Criar conta
            </a>
          )}
          {!entry && (
            <a className="button primary" href="/?conta=entrar">
              <Icon name="login" size={16} />
              Entrar
            </a>
          )}
        </div>
      </div>
    </header>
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

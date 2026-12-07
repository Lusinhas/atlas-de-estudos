import { Finder } from "~/features/search/finder";
import { Brand } from "~/ui/common";
import { Icon } from "~/ui/elements";
import { Account, Links } from "./links";
import { Side } from "./side";
import { Connection, Preferences } from "./status";

interface HeaderProps {
  url: URL;
  editorial?: boolean;
  signedIn?: boolean;
  collapsed?: boolean;
}

export function Header(props: HeaderProps) {
  const { url, editorial = true, signedIn = false } = props;
  const path = url.pathname;
  const account = signedIn ? "account" : "login";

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

interface PublicBarProps {
  registration?: boolean;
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

export function PublicBar({ registration = false, sections = false }: PublicBarProps) {
  return (
    <header className="mast mast-public">
      <div className="wrap mast-bar">
        <div className="mast-start">
          <Brand full />
        </div>
        <nav className="mast-public-links" aria-label="Seções do Atlas">
          {(sections ? links : anchors).map(([href, label]) => (
            <a className="mast-link" href={href} key={href}>
              {label}
            </a>
          ))}
        </nav>
        <div className="mast-end">
          <Preferences />
          {registration && (
            <a className="button quiet" href="/?conta=cadastro">
              Criar conta
            </a>
          )}
          <a className="button primary" href="/?conta=entrar">
            <Icon name="login" size={16} />
            Entrar
          </a>
        </div>
      </div>
    </header>
  );
}

function initial(url: URL) {
  return url.pathname === "/busca" ? (url.searchParams.get("busca") ?? "") : "";
}

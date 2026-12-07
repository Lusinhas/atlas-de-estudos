import { Finder } from "~/features/search/finder";
import { Brand } from "~/ui/common";
import { AtlasIcon } from "~/ui/elements";
import { Links } from "./links";
import { Status } from "./status";

export function Header({
  url,
  editorial = true,
  locked = false,
  signedIn = false,
}: {
  url: URL;
  editorial?: boolean;
  locked?: boolean;
  signedIn?: boolean;
}) {
  const path = url.pathname;
  const account = signedIn ? "account" : locked ? "login" : undefined;

  return (
    <header className="mast">
      <Status />
      <div className="wrap mast-bar">
        <Brand />
        <search className="global-search">
          {locked ? (
            <a className="finder finder-login" href="/busca">
              <AtlasIcon name="search" size={16} />
              Entre para pesquisar no acervo
            </a>
          ) : (
            <Finder
              initial={path === "/busca" ? (url.searchParams.get("busca") ?? "") : ""}
            />
          )}
        </search>
        <nav className="mast-tools" aria-label="Atalhos pessoais" data-marks="tools">
          <Links path={path} tools editorial={editorial} account={account} />
        </nav>
        <details className="mast-menu">
          <summary>
            <span className="menu-open">
              <AtlasIcon name="menu" size={16} />
              Menu
            </span>
            <span className="menu-close">
              <AtlasIcon name="close" size={16} />
              Fechar
            </span>
          </summary>
        </details>
      </div>
      <nav aria-label="Seções de estudo" className="sections">
        <div className="wrap sections-sheet">
          <div className="sections-rail" data-marks="sections">
            <Links path={path} />
          </div>
          <div className="sections-personal">
            <Links
              path={path}
              tools
              editorial={editorial}
              account={account}
              skip={["/caderno", "/?conta=entrar"]}
            />
          </div>
        </div>
      </nav>
    </header>
  );
}

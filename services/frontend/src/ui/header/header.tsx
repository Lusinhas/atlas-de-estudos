import { Finder } from "~/features/search/finder";
import { Brand } from "~/ui/common";
import { AtlasIcon } from "~/ui/elements";
import { Links } from "./links";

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
  return (
    <header className="mast">
      <div className="wrap mast-row">
        <Brand />
        <search className="global-search">
          {locked ? (
            <a className="finder finder-login" href="/busca">
              Entre para pesquisar no acervo
              <span className="finder-glyph">
                <AtlasIcon name="search" size={20} />
              </span>
            </a>
          ) : (
            <Finder
              initial={
                url.pathname === "/busca" ? (url.searchParams.get("busca") ?? "") : ""
              }
            />
          )}
        </search>
        <div className="mast-tools">
          <Links
            path={url.pathname}
            tools
            editorial={editorial}
            account={signedIn ? "account" : locked ? "login" : undefined}
          />
        </div>
      </div>
      <nav aria-label="Seções de estudo" className="sections">
        <div className="wrap">
          <Links path={url.pathname} />
        </div>
      </nav>
    </header>
  );
}

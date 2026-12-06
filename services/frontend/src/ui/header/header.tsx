import { Menu } from "lucide-react";
import type { KeyboardEvent } from "react";
import { SearchMenu } from "~/features/search/finder";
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
  const path = url.pathname;
  const tools = {
    path,
    tools: true,
    editorial,
    account: signedIn ? ("account" as const) : locked ? ("login" as const) : undefined,
  };
  const term = path === "/busca" ? (url.searchParams.get("busca") ?? "") : "";

  return (
    <header className="mast">
      <div className="wrap mast-shell">
        <Brand />
        <nav aria-label="Seções de estudo" className="sections mast-desktop">
          <div className="wrap">
            <Links path={path} />
          </div>
        </nav>
        <div className="mast-actions">
          {locked ? (
            <a
              className="mast-trigger"
              href="/busca"
              aria-label="Entre para pesquisar no acervo"
            >
              <AtlasIcon name="search" size={19} />
              <span>Buscar</span>
            </a>
          ) : (
            <SearchMenu initial={term} />
          )}
          <div className="mast-tools">
            <Links {...tools} />
          </div>
          <details className="mast-menu" name="atlas-header" onKeyDown={dismissPanel}>
            <summary className="mast-trigger" aria-label="Menu">
              <Menu size={19} aria-hidden="true" />
              <span>Menu</span>
            </summary>
            <div className="mast-popover">
              <nav aria-label="Seções de estudo" className="mast-menu-nav">
                <Links path={path} />
              </nav>
              <div className="mast-menu-tools">
                <Links {...tools} />
              </div>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}

function dismissPanel(event: KeyboardEvent<HTMLDetailsElement>) {
  if (event.key !== "Escape" || event.defaultPrevented) {
    return;
  }

  const panel = event.currentTarget;
  if (panel.open) {
    event.preventDefault();
    panel.open = false;
    panel.querySelector("summary")?.focus();
  }
}

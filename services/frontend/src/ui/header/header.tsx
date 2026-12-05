import { Finder } from "~/features/search/finder";
import { Brand } from "~/ui/common";
import { Links } from "./links";

export function Header({
  url,
  editorial = true,
  locked = false,
}: {
  url: URL;
  editorial?: boolean;
  locked?: boolean;
}) {
  return (
    <header className="mast">
      <div className="wrap mast-row">
        <Brand />
        <Finder
          locked={locked}
          initial={
            url.pathname === "/busca" ? (url.searchParams.get("busca") ?? "") : ""
          }
        />
        <div className="mast-tools">
          <Links path={url.pathname} tools editorial={editorial} />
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

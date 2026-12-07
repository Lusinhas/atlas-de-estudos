import { AtlasIcon, Icon } from "~/ui/elements";
import { pages } from "./pages";

const tools = [
  ["/caderno", "notebook"],
  ["/caderno/revisao", "history"],
  ["/caderno/erros", "error"],
  ["/caderno/sem-rede", "download"],
  ["/sincronizar", "devices"],
] as const;

export function Tools({ path }: { path: string }) {
  return (
    <nav className="nb-side nb-tools" aria-label="Ferramentas do caderno">
      <p className="nb-side-title">No caderno</p>
      <ul>
        {tools.map(([href, icon]) => (
          <li key={href}>
            <a href={href} aria-current={href === path ? "page" : undefined}>
              <AtlasIcon name={icon} size={16} />
              {pages[href].title}
              <Icon name="next" size={16} />
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

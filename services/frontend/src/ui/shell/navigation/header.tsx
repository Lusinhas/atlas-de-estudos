import { NavLink, useLocation, useNavigation } from "react-router";

import { Icon } from "@/ui/symbols";
import { Finder } from "../search";
import { RailFace, useRail } from "../tabs";
import { Brand } from "./brand";
import { Menu } from "./menu";

const tools = [
  ["/caderno", "notebook", "notebook", "Meu caderno"],
  ["/sincronizar", "sync", "sync", "Sincronizar aparelhos"],
  ["/admin", "editorial", "write", "Área editorial"],
] as const;

export function Header() {
  const { pathname } = useLocation();
  const pending = useNavigation().location?.pathname;
  const section = (path: string) => `/${path.split("/")[1] ?? ""}`;
  const rail = useRail(section(pathname), pending && section(pending));

  return (
    <header className="siteHeader">
      <div className="wrap top">
        <Brand />
        <Finder />
        <div className="utilities paintRail" ref={rail}>
          {tools.map(([path, style, icon, label]) => {
            const content = (
              <>
                <Icon name={icon} />
                <span className="utilityLabel">{label}</span>
              </>
            );

            return (
              <NavLink
                key={path}
                data-tab=""
                data-relief=""
                to={path}
                className={`utility ${style}`}
                aria-label={label}
                title={label}
                viewTransition
              >
                {content}
                <RailFace>{content}</RailFace>
              </NavLink>
            );
          })}
        </div>
      </div>
      <Menu />
    </header>
  );
}

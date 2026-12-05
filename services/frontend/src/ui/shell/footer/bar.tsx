import { NavLink } from "react-router";

import { Icon } from "@/ui/symbols";

import { Brand } from "../navigation/brand";
import { Credits } from "./credits";

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footerBar">
        <Brand />
        <nav className="footerLinks" aria-label="Rodapé">
          <NavLink data-relief="" to="/aulas" viewTransition>
            Aulas
          </NavLink>
          <NavLink data-relief="" to="/caderno" viewTransition>
            Meu caderno
          </NavLink>
          <NavLink
            data-relief=""
            className="footerSync"
            to="/sincronizar"
            viewTransition
          >
            <Icon name="sync" size={18} />
            <span>Sincronizar aparelhos</span>
          </NavLink>
          <Credits />
        </nav>
      </div>
    </footer>
  );
}

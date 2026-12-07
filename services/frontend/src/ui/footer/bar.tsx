import { Fragment } from "react";
import { Brand } from "~/ui/common";
import { Credits } from "./credits";

const links = [
  ["/aulas", "Aulas"],
  ["/caderno", "Meu caderno"],
  ["/sincronizar", "Sincronizar aparelhos"],
] as const;

export function Footer({ path }: { path: string }) {
  return (
    <footer className="site-footer">
      <div className="wrap footer-stack">
        <Brand />
        <p className="footer-note">Aulas, questões e provas num só lugar.</p>
        <nav className="footer-links" aria-label="Rodapé">
          {links.map(([href, label]) => (
            <Fragment key={href}>
              <a
                className="footer-link"
                href={href}
                aria-current={
                  path === href || path.startsWith(`${href}/`) ? "page" : undefined
                }
              >
                {label}
              </a>
              <span className="footer-dot" aria-hidden="true" />
            </Fragment>
          ))}
          <Credits />
        </nav>
      </div>
    </footer>
  );
}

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
      <div className="wrap footer-row">
        <div className="footer-brand">
          <Brand />
          <p>Aulas, questões e provas num só lugar.</p>
        </div>
        <nav className="footer-links" aria-label="Rodapé">
          {links.map(([href, label]) => (
            <a
              className="footer-link"
              href={href}
              key={href}
              aria-current={
                path === href || path.startsWith(`${href}/`) ? "page" : undefined
              }
            >
              {label}
            </a>
          ))}
          <Credits />
        </nav>
      </div>
    </footer>
  );
}

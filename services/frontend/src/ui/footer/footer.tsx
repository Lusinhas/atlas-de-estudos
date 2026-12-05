import { Brand } from "~/ui/common";
import { Icon } from "~/ui/elements";
import { Credits } from "./credits";

const destinations = [
  ["/aulas", "Aulas"],
  ["/caderno", "Meu caderno"],
  ["/sincronizar", "Sincronizar aparelhos"],
];

export function Footer({
  path,
  signedIn,
  editorial,
}: {
  path: string;
  editorial: boolean;
  signedIn: boolean;
}) {
  return (
    <footer className="foot">
      <div className="wrap foot-row">
        <Brand />
        <nav aria-label="Rodapé">
          {destinations.map(([href, label]) => {
            const current = path === href || path.startsWith(`${href}/`);
            const devices = href === "/sincronizar";

            return (
              <a
                key={href}
                href={href}
                aria-current={current ? "page" : undefined}
                className={devices ? "devices" : undefined}
              >
                {devices && <Icon name="devices" size={18} />}
                <span>{label}</span>
              </a>
            );
          })}
          {editorial && <a href="/admin">Painel editorial</a>}
          {signedIn && <a href="/conta">Minha conta</a>}
          <Credits />
        </nav>
      </div>
    </footer>
  );
}

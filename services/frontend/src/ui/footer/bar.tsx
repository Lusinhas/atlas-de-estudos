import { Brand } from "~/ui/common";
import { AtlasIcon, usePress } from "~/ui/elements";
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
        <Brand />
        <nav className="footer-links" aria-label="Rodapé">
          {links.map(([href, label]) => (
            <FooterLink
              href={href}
              label={label}
              active={path === href || path.startsWith(`${href}/`)}
              key={href}
            />
          ))}
          <Credits />
        </nav>
      </div>
    </footer>
  );
}

function FooterLink({
  href,
  label,
  active,
}: {
  href: string;
  label: string;
  active: boolean;
}) {
  const anchor = usePress<HTMLAnchorElement>(true);

  return (
    <a
      className="footer-control"
      ref={anchor}
      href={href}
      aria-current={active ? "page" : undefined}
    >
      {href === "/sincronizar" && <AtlasIcon name="devices" size={18} />}
      {label}
    </a>
  );
}

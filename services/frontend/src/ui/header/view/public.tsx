import { legacyAddress } from "~/features/identity/links";
import { Brand, useSite } from "~/ui/brand";
import { Icon } from "~/ui/elements";
import { studyAreas } from "~/ui/header/order";
import { Preferences } from "./status";

interface PublicBarProps {
  registration?: boolean;
  entry?: boolean;
  sections?: boolean;
}

export function PublicBar(props: PublicBarProps) {
  const { shortName } = useSite();
  const register = props.registration && !props.entry;
  const target = (href: string) =>
    props.sections ? href : legacyAddress("entrar", href);

  return (
    <header className="mast mast-public">
      <div className="wrap mast-bar">
        <div className="mast-start">
          <Brand expanded />
        </div>
        <nav className="mast-public-links" aria-label={`Seções do ${shortName}`}>
          {studyAreas.map(({ href, label }) => (
            <a key={href} className="mast-link" href={target(href)}>
              {label}
            </a>
          ))}
          <button
            type="button"
            className="mast-link mast-explore"
            popoverTarget="estudar"
          >
            <span>Estudar</span>
            <Icon name="down" />
          </button>
          <div className="menu mast-catalog" id="estudar" popover="auto">
            <p className="menu-label">Seções de estudo</p>
            {studyAreas.map(({ href, label, icon, area }) => (
              <a key={href} data-area={area} className="menu-item" href={target(href)}>
                <Icon name={icon} size={18} />
                {label}
                <Icon name="arrow" />
              </a>
            ))}
            <div className="mast-extra">
              <a className="menu-item" href="/#plataforma">
                Como funciona
              </a>
              <a className="menu-item" href="/#sobre-o-atlas">
                Perguntas frequentes
              </a>
              {register && (
                <a className="menu-item mast-register" href="/?conta=cadastro">
                  <Icon name="enroll" />
                  Criar conta
                </a>
              )}
            </div>
          </div>
        </nav>
        <div className="mast-end">
          <Preferences />
          {register && (
            <a className="mast-link mast-register" href="/?conta=cadastro">
              Criar conta
            </a>
          )}
          {!props.entry && (
            <a className="button primary" href="/?conta=entrar">
              Entrar
            </a>
          )}
        </div>
      </div>
    </header>
  );
}

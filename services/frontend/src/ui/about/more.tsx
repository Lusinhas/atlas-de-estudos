import { useSite } from "~/ui/brand";
import { Icon } from "~/ui/elements";

export function More({ editorial }: { editorial: boolean }) {
  const { shortName } = useSite();

  return (
    <div className="side-more-menu">
      <button
        type="button"
        className="tab side-link more-open"
        popoverTarget="menu-mais"
        data-tip="Mais"
      >
        <Icon name="more" size={20} />
        <span className="side-label">Mais</span>
      </button>
      <div id="menu-mais" popover="auto" className="menu more-menu">
        <nav aria-label={`Sobre o ${shortName}`}>
          <a className="menu-item" href="/#sobre-o-atlas">
            <Icon name="license" size={16} />
            Créditos das artes
          </a>
          <a className="menu-item" href="/api/docs">
            <Icon name="link" size={16} />
            Documentação da API
          </a>
          {editorial && (
            <a className="menu-item" href="/admin">
              <Icon name="edit" size={16} />
              Acesso da equipe
            </a>
          )}
        </nav>
      </div>
    </div>
  );
}

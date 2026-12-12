import { creatable, createHref, sections } from "~/features/editor/navigation/sections";
import { Icon } from "~/ui/elements";

export function CreateMenu() {
  return (
    <div className="editor-create">
      <button type="button" className="button primary" popoverTarget="editor-criar">
        <Icon name="plus" size={20} />
        Criar registro
        <Icon name="down" size={16} />
      </button>
      <div id="editor-criar" popover="auto" className="menu editor-create-menu">
        <p className="menu-label">Escolha a coleção</p>
        <nav aria-label="Criar registro em">
          {creatable.map((key) => {
            const [title, icon] = sections[key];

            return (
              <a key={key} className="menu-item" href={createHref(key)}>
                <Icon name={icon} size={16} />
                {title}
              </a>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

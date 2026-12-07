import { Appearance } from "~/ui/appearance";
import { Icon } from "~/ui/elements/icons";

export function Status() {
  return (
    <div className="status-line">
      <div className="wrap status-bar">
        <p className="status" aria-live="polite">
          <i className="status-led" aria-hidden="true" />
          <span className="status-online">Conectado</span>
          <span className="status-offline">
            Sem conexão · o caderno continua salvo neste aparelho
          </span>
        </p>
        <button
          type="button"
          className="appearance-trigger"
          popoverTarget="aparencia-menu"
        >
          <Icon name="appearance" size={16} />
          Aparência
        </button>
        <div id="aparencia-menu" popover="auto" className="menu appearance-menu">
          <Appearance />
        </div>
      </div>
    </div>
  );
}

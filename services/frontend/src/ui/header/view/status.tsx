import { Appearance } from "~/ui/appearance";
import { Icon } from "~/ui/elements";

export function Connection() {
  return (
    <p className="status" aria-live="polite">
      <i className="status-led" aria-hidden="true" />
      <span className="status-online">Conectado</span>
      <span className="status-offline">
        Sem conexão · o caderno continua salvo neste aparelho
      </span>
    </p>
  );
}

export function Preferences() {
  return (
    <div className="mast-preferences">
      <button
        type="button"
        className="mast-icon appearance-trigger"
        popoverTarget="aparencia-menu"
        aria-label="Aparência"
        data-tip="Aparência"
      >
        <Icon name="appearance" size={20} />
      </button>
      <div id="aparencia-menu" popover="auto" className="menu appearance-menu">
        <Appearance name="aparencia" />
      </div>
    </div>
  );
}

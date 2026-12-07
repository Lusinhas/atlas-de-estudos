import type { Row } from "~/features/editor/session";
import { Icon } from "~/ui/elements";

export function Current({ remote, adopt }: { remote: Row; adopt: () => void }) {
  return (
    <aside className="row-note warning hint-current" aria-labelledby="hint-current">
      <Icon name="alert" size={16} />
      <div>
        <h3 id="hint-current">Pistas da versão atual</h3>
        {Array.isArray(remote.hints) && <p>{remote.hints.map(String).join(" · ")}</p>}
        <button type="button" className="button small" onClick={adopt}>
          Usar versão atual como base
        </button>
      </div>
    </aside>
  );
}

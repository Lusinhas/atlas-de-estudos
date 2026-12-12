import type { Row } from "~/features/editor/session";
import { Icon } from "~/ui/elements";

export function Current({ remote, adopt }: { remote: Row; adopt: () => void }) {
  const hints = Array.isArray(remote.hints) ? remote.hints.map(String) : [];

  return (
    <aside className="notice warning hint-current" aria-labelledby="hint-current">
      <Icon name="alert" size={16} />
      <div>
        <h3 id="hint-current">Pistas da versão atual</h3>
        {hints.length > 0 && (
          <ol className="hint-remote">
            {hints.map((hint) => (
              <li key={hint}>{hint}</li>
            ))}
          </ol>
        )}
        <button type="button" className="button small" onClick={adopt}>
          Usar versão atual como base
        </button>
      </div>
    </aside>
  );
}

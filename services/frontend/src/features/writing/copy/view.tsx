import { useEffect, useState } from "react";
import { type DraftCopy, draftCopy, followRecords } from "~/features/sync/local";
import { Icon } from "~/ui/elements";
import { signedIn } from "~/ui/session";
import { copyDate } from "./words";

interface CopyProps {
  id: string;
  path: string;
  restore: (text: string) => void;
}

export function CopyView({ id, path, restore }: CopyProps) {
  const copy = useRequestedCopy(id);

  if (copy === undefined) {
    return null;
  }

  if (copy === null) {
    return (
      <p className="notice warning" role="status">
        A cópia pedida não está mais no seu caderno.
      </p>
    );
  }

  return (
    <section className="wr-copy" aria-labelledby="copia-titulo">
      <header className="wr-copy-head">
        <h3 id="copia-titulo">Cópia de rascunho</h3>
        <p className="meta">
          <span>Salva em {copyDate(copy.at)}</span>
        </p>
      </header>
      <p className="wr-copy-text">{copy.text}</p>
      <div className="wr-copy-actions">
        <button
          type="button"
          className="button small"
          onClick={() => restore(copy.text)}
        >
          <Icon name="refresh" size={16} />
          Restaurar este texto
        </button>
        <a className="button small quiet" href={path}>
          Fechar cópia
        </a>
      </div>
    </section>
  );
}

function useRequestedCopy(id: string) {
  const [copy, setCopy] = useState<DraftCopy | null>();

  useEffect(() => {
    const requested = new URLSearchParams(location.search).get("copia");

    if (!requested || !signedIn()) {
      return;
    }

    return followRecords(
      () => draftCopy(id, requested, location.pathname).catch(() => null),
      setCopy,
    );
  }, [id]);

  return copy;
}

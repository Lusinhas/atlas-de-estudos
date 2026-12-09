import { type RefObject, useEffect, useRef, useState } from "react";
import { type DraftCopy, draftCopy, followRecords } from "~/features/sync/local";
import { Fold, Icon } from "~/ui/elements";
import { reducedMotion } from "~/ui/motion";
import { signedIn } from "~/ui/session";
import { copyDate, inPlace } from "./words";

interface CopyProps {
  id: string;
  requested: string | null;
  path: string;
  restore: (text: string) => void;
  close: () => void;
}

export function CopyView({ id, requested, path, restore, close }: CopyProps) {
  const loaded = useRequestedCopy(id, requested);
  const [held, hold] = useState(loaded);
  const open = !!requested && (loaded ?? held) !== undefined;
  const view = useRef<HTMLElement>(null);
  const shown = open ? held?.id : undefined;

  if (requested && loaded !== undefined && loaded !== held) {
    hold(loaded);
  }

  useEffect(() => {
    if (shown) {
      const behavior = reducedMotion() ? "auto" : "smooth";
      view.current?.scrollIntoView({ block: "nearest", behavior });
    }
  }, [shown]);

  return (
    <Fold open={open}>
      {held === null && (
        <p className="notice warning wr-copy-missing" role="status">
          A cópia pedida não está mais no seu caderno.
        </p>
      )}
      {held && (
        <CopyBox copy={held} view={view} path={path} restore={restore} close={close} />
      )}
    </Fold>
  );
}

interface BoxProps extends Omit<CopyProps, "id" | "requested"> {
  copy: DraftCopy;
  view: RefObject<HTMLElement | null>;
}

function CopyBox({ copy, view, path, restore, close }: BoxProps) {
  return (
    <section ref={view} className="wr-copy" aria-labelledby="copia-titulo">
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
        <a
          className="button small quiet"
          href={path}
          onClick={(event) => inPlace(event, close)}
        >
          Fechar cópia
        </a>
      </div>
    </section>
  );
}

function useRequestedCopy(id: string, requested: string | null) {
  const [copy, setCopy] = useState<DraftCopy | null>();

  useEffect(() => {
    setCopy(undefined);

    if (!requested || !signedIn()) {
      return;
    }

    return followRecords(
      () => draftCopy(id, requested, location.pathname).catch(() => null),
      setCopy,
    );
  }, [id, requested]);

  return copy;
}

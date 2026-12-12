import { type ReactNode, type RefObject, useEffect, useRef } from "react";
import type { DraftCopy } from "~/features/sync/local";
import { Fold, Icon } from "~/ui/elements";
import { reducedMotion, useAnimatedSize } from "~/ui/motion";
import { type Slot, useCopySlot } from "./track";
import { copyDate, inPlace } from "./words";

interface CopyProps {
  id: string;
  requested: string | null;
  path: string;
  notice: ReactNode;
  warned: boolean;
  restore: (text: string) => void;
  close: () => void;
}

export function CopyView({ id, requested, warned, notice, ...actions }: CopyProps) {
  const { shown, content, held, swaps } = useCopySlot(id, requested, warned);
  const region = useAnimatedSize<HTMLDivElement>(swaps || undefined);

  useArrival(region, shown, held?.id);

  return (
    <div ref={region}>
      <Fold open={!!shown}>
        {content === "notice" && notice}
        {content === "copy" && held === null && (
          <p className="notice warning wr-copy-missing" role="status" tabIndex={-1}>
            A cópia pedida não está mais no seu caderno.
          </p>
        )}
        {content === "copy" && held && <CopyBox copy={held} {...actions} />}
      </Fold>
    </div>
  );
}

function useArrival(
  region: RefObject<HTMLDivElement | null>,
  shown: Slot | undefined,
  copyId?: string,
) {
  const previous = useRef(shown);

  useEffect(() => {
    const from = previous.current;
    const box = region.current?.querySelector<HTMLElement>("[tabindex='-1']");
    const behavior = reducedMotion() ? "auto" : "smooth";

    previous.current = shown;

    if (shown !== "copy" || !box) {
      return;
    }

    if (copyId) {
      box.scrollIntoView({ block: "nearest", behavior });
    }

    if (from === "notice") {
      box.focus({ preventScroll: true });
    }
  }, [region, shown, copyId]);
}

type BoxProps = Pick<CopyProps, "path" | "restore" | "close"> & { copy: DraftCopy };

function CopyBox({ copy, path, restore, close }: BoxProps) {
  return (
    <section className="wr-copy" aria-labelledby="copia-titulo">
      <header className="wr-copy-head">
        <h3 id="copia-titulo" tabIndex={-1}>
          Cópia de rascunho
        </h3>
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

import { type ReactNode, useEffect, useRef } from "react";
import type { DraftCopy } from "~/features/sync/local";
import { reducedMotion } from "~/ui/motion";
import { copyDate, copyLink, inPlace } from "./words";

interface NoticeProps {
  copy?: DraftCopy;
  path: string;
  conflict: boolean;
  open: (id: string) => void;
}

export function ConflictNotice({ copy, path, conflict, open }: NoticeProps) {
  if (copy) {
    return (
      <Unfold reveal={copy.id}>
        <span>
          Este rascunho mudou em outro aparelho. O texto que não ficou nesta página foi
          guardado como cópia no seu caderno em {copyDate(copy.at)}.
        </span>
        <a
          className="button small"
          href={copyLink(path, copy.id)}
          onClick={(event) => inPlace(event, () => open(copy.id))}
        >
          Abrir a cópia
        </a>
      </Unfold>
    );
  }

  if (!conflict) {
    return null;
  }

  return (
    <Unfold>
      Este rascunho mudou em outro aparelho. Ao salvar, o texto desta página fica no
      rascunho e o outro vira uma cópia no seu caderno.
    </Unfold>
  );
}

function Unfold({ reveal, children }: { reveal?: string; children: ReactNode }) {
  const slot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reveal) {
      const behavior = reducedMotion() ? "auto" : "smooth";
      slot.current?.scrollIntoView({ block: "nearest", behavior });
    }
  }, [reveal]);

  return (
    <div ref={slot} className="wr-conflict">
      <div>
        <p className="notice warning" role="status">
          {children}
        </p>
      </div>
    </div>
  );
}

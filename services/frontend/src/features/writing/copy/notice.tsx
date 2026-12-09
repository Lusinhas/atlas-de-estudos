import { useEffect, useRef } from "react";
import type { DraftCopy } from "~/features/sync/local";
import { Fold } from "~/ui/elements";
import { reducedMotion } from "~/ui/motion";
import { copyDate, copyLink, inPlace } from "./words";

interface NoticeProps {
  copy?: DraftCopy;
  opened?: string;
  path: string;
  conflict: boolean;
  open: (id: string) => void;
}

export function ConflictNotice({ copy, opened, path, conflict, open }: NoticeProps) {
  const notice = useRef<HTMLParagraphElement>(null);
  const visible = copy ? copy.id !== opened : conflict;
  const reveal = visible ? copy?.id : undefined;

  useEffect(() => {
    if (reveal) {
      const behavior = reducedMotion() ? "auto" : "smooth";
      notice.current?.scrollIntoView({ block: "nearest", behavior });
    }
  }, [reveal]);

  return (
    <Fold open={visible} className="wr-conflict">
      <p ref={notice} className="notice warning" role="status">
        {copy ? (
          <>
            <span>
              Este rascunho mudou em outro aparelho. O texto que não ficou nesta página
              foi guardado como cópia no seu caderno em {copyDate(copy.at)}.
            </span>
            <a
              className="button small"
              href={copyLink(path, copy.id)}
              onClick={(event) => inPlace(event, () => open(copy.id))}
            >
              Abrir a cópia
            </a>
          </>
        ) : (
          "Este rascunho mudou em outro aparelho. Ao salvar, o texto desta página fica " +
          "no rascunho e o outro vira uma cópia no seu caderno."
        )}
      </p>
    </Fold>
  );
}

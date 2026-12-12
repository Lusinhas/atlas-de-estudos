import { useEffect, useRef } from "react";
import type { DraftCopy } from "~/features/sync/local";
import { reducedMotion } from "~/ui/motion";
import { copyDate, copyLink, inPlace } from "./words";

interface NoticeProps {
  copy?: DraftCopy;
  path: string;
  open: (id: string) => void;
}

export function noticeShown(copy?: DraftCopy, opened?: string, conflict = false) {
  return copy ? copy.id !== opened : conflict;
}

export function ConflictNotice({ copy, path, open }: NoticeProps) {
  const notice = useRef<HTMLParagraphElement>(null);
  const reveal = copy?.id;

  useEffect(() => {
    if (reveal) {
      const behavior = reducedMotion() ? "auto" : "smooth";
      notice.current?.scrollIntoView({ block: "nearest", behavior });
    }
  }, [reveal]);

  return (
    <p ref={notice} className="notice warning wr-conflict" role="status">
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
  );
}

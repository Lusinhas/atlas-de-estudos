import { useNewCopy } from "./track";
import { copyDate, copyLink } from "./words";

interface NoticeProps {
  id: string;
  path: string;
  conflict: boolean;
}

export function ConflictNotice({ id, path, conflict }: NoticeProps) {
  const copy = useNewCopy(id);

  if (copy) {
    return (
      <p className="notice warning" role="status">
        <span>
          Este rascunho mudou em outro aparelho. O texto que não ficou nesta página foi
          guardado como cópia no seu caderno em {copyDate(copy.at)}.{" "}
          <a href={copyLink(path, copy.id)}>Abrir a cópia</a>
        </span>
      </p>
    );
  }

  if (!conflict) {
    return null;
  }

  return (
    <p className="notice warning" role="status">
      Este rascunho mudou em outro aparelho. Ao salvar, o texto desta página fica no
      rascunho e o outro vira uma cópia no seu caderno.
    </p>
  );
}

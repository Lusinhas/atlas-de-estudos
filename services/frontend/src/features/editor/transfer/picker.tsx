import { useId } from "react";
import { Icon } from "@/ui";

export function FilePicker({
  media = false,
  busy,
  files,
  select,
}: {
  media?: boolean;
  busy: boolean;
  files: readonly File[];
  select: (files: File[]) => void;
}) {
  const id = useId();

  const name =
    files.length > 1 ? `${files.length} arquivos selecionados` : files[0]?.name;

  return (
    <div className="archiveField">
      <label htmlFor={id}>{media ? "Imagem" : "Arquivo do acervo"}</label>
      <div className="archivePicker">
        <input
          id={id}
          type="file"
          name="file"
          accept={media ? "image/png,image/jpeg,image/webp" : ".tar.gz,.tgz,.zip"}
          required={media || !files.length}
          multiple={!media}
          disabled={busy}
          onChange={(event) => {
            const input = event.currentTarget;
            const selected = Array.from(input.files ?? []);

            if (!media) {
              input.value = "";
            }

            select(selected);
          }}
        />
        <span aria-hidden="true">
          <Icon name="exam" size={17} />
          {media ? "Escolher arquivo" : "Escolher arquivos"}
        </span>
        <small aria-hidden="true">{name || "Nenhum arquivo selecionado"}</small>
      </div>
    </div>
  );
}

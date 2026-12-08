import { useId, useRef, useState } from "react";
import { Control, described } from "~/features/editor/controls";
import { Icon } from "~/ui/elements";
import type { Preview } from "./choice";
import { type ImageProblem, useUpload } from "./image";

interface UploadProps {
  token: string;
  preview?: Preview;
  saved: boolean;
  accept: (preview: Preview) => void;
}

const hints = {
  alt: "Descreva a imagem para quem usa leitor de tela.",
  file: "PNG, JPEG ou WebP com até 8 MiB.",
};

export function Upload({ token, preview, saved, accept }: UploadProps) {
  const id = useId();
  const altInput = useRef<HTMLInputElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const [alt, setAlt] = useState(preview?.alt ?? "");
  const upload = useUpload(token, accept);
  const message = (field: ImageProblem["field"]) =>
    upload.problem?.field === field ? upload.problem.message : undefined;

  async function submit() {
    if (upload.busy) {
      return;
    }

    const file = fileInput.current;
    const issue = await upload.send(alt, file?.files?.[0]);

    if (issue) {
      (issue.field === "alt" ? altInput : fileInput).current?.focus();
    } else if (file) {
      file.value = "";
    }
  }

  return (
    <div className="icon-upload">
      <Shown preview={preview} saved={saved} />
      <Control
        id={`${id}-alt`}
        label="Texto alternativo"
        hint={hints.alt}
        problem={message("alt")}
      >
        <input
          ref={altInput}
          id={`${id}-alt`}
          value={alt}
          onChange={(event) => setAlt(event.currentTarget.value)}
          {...described(`${id}-alt`, hints.alt, message("alt"))}
        />
      </Control>
      <Control
        id={`${id}-file`}
        label="Arquivo da imagem"
        hint={hints.file}
        problem={message("file")}
      >
        <input
          ref={fileInput}
          id={`${id}-file`}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          {...described(`${id}-file`, hints.file, message("file"))}
        />
      </Control>
      <button
        type="button"
        className="button"
        aria-disabled={upload.busy || undefined}
        onClick={submit}
      >
        <Icon name="externalFile" size={16} />
        <span key={upload.busy ? "busy" : "idle"} className="arrive">
          {upload.busy ? "Enviando imagem…" : "Enviar imagem"}
        </span>
      </button>
    </div>
  );
}

function Shown({ preview, saved }: { preview?: Preview; saved: boolean }) {
  const caption = saved
    ? "Imagem atual do ícone."
    : "Imagem enviada. Salve o registro para usá-la.";

  return (
    <figure className="icon-preview">
      <span className="icon-frame">
        {preview ? (
          <img src={preview.url} alt={preview.alt} />
        ) : (
          <Icon name="externalFile" size={32} />
        )}
      </span>
      <figcaption role="status">
        {preview ? caption : "Nenhuma imagem enviada."}
      </figcaption>
    </figure>
  );
}

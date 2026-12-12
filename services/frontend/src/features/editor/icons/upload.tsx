import { useRef, useState } from "react";
import { Field } from "~/features/editor/controls";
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
      <Field
        ref={altInput}
        label="Texto alternativo"
        hint={hints.alt}
        problem={message("alt")}
        value={alt}
        onChange={(event) => setAlt(event.currentTarget.value)}
      />
      <Field
        ref={fileInput}
        label="Arquivo da imagem"
        hint={hints.file}
        problem={message("file")}
        type="file"
        accept="image/png,image/jpeg,image/webp"
      />
      <button
        type="button"
        className="button"
        aria-disabled={upload.busy || undefined}
        onClick={submit}
      >
        <Icon name="upload" size={20} />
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
          <Icon name="upload" size={28} />
        )}
      </span>
      <figcaption role="status">
        {preview ? caption : "Nenhuma imagem enviada."}
      </figcaption>
    </figure>
  );
}

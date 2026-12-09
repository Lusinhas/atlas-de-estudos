import { type FormEvent, useState } from "react";
import { type EditorState, request, useAction } from "~/features/editor/session";
import { Icon, Toast } from "~/ui/elements";
import { useExit } from "~/ui/motion";
import { Asset, Institution } from "./fields";
import { useCreation } from "./reveal";

const copy = {
  arquivos: {
    title: "Novo arquivo",
    description: "Envie uma imagem PNG, JPEG ou WebP com texto alternativo.",
    submit: "Enviar arquivo",
    done: "Arquivo enviado.",
  },
  instituicoes: {
    title: "Nova instituição",
    description:
      "Cadastre o nome completo, a sigla e o identificador usado nos endereços.",
    submit: "Salvar instituição",
    done: "Instituição cadastrada.",
  },
};

export function Utilities({ state }: { state: EditorState }) {
  const upload = state.section === "arquivos";
  const action = useAction();
  const [saved, setSaved] = useState("");
  const creation = useCreation();
  const { ref, mounted, closing } = useExit<HTMLDivElement>(creation.open);

  if (!mounted || (!upload && state.section !== "instituicoes")) {
    return null;
  }

  const text = upload ? copy.arquivos : copy.instituicoes;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const body = new FormData(event.currentTarget);

    if (upload && !String(body.get("key") ?? "").trim()) {
      body.delete("key");
    }

    action.run(async () => {
      const resource = upload ? "assets" : "institutions";
      const payload = upload ? body : Object.fromEntries(body);
      const result = await request(resource, "POST", state.token ?? "", payload);
      setSaved(result.id);

      return text.done;
    });
  }

  return (
    <div ref={ref} className="editor-fold" data-closing={closing || undefined}>
      <div>
        <section
          id="criar"
          className="sheet editor-creation"
          aria-labelledby="criar-titulo"
        >
          <header className="sheet-head">
            <h2 id="criar-titulo" tabIndex={-1}>
              {text.title}
            </h2>
            <p>{text.description}</p>
          </header>
          <form method="post" className="setting-form field-grid" onSubmit={submit}>
            {upload ? <Asset /> : <Institution />}
            <Commands
              label={text.submit}
              pending={action.pending}
              record={saved ? recordPath(state.section, saved) : ""}
              cancel={creation.close}
            />
            <Toast {...action.notice} />
          </form>
        </section>
      </div>
    </div>
  );
}

function recordPath(section: string, id: string) {
  return `/admin/${section}/${encodeURIComponent(id)}`;
}

interface CommandsProps {
  label: string;
  pending: boolean;
  record: string;
  cancel: () => void;
}

function Commands(props: CommandsProps) {
  return (
    <div className="row-actions">
      <button
        className="button primary"
        type="submit"
        aria-disabled={props.pending || undefined}
        data-busy={props.pending || undefined}
      >
        {props.label}
      </button>
      {props.record && (
        <a className="button editor-saved" href={props.record}>
          <Icon name="edit" size={16} />
          Editar registro
        </a>
      )}
      <button className="button quiet" type="button" onClick={props.cancel}>
        Cancelar
      </button>
    </div>
  );
}

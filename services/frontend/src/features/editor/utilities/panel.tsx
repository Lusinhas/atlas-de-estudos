import { type FormEvent, useEffect, useState } from "react";
import { type EditorState, request, useAction } from "~/features/editor/session";
import { ExpandSetting } from "~/features/identity/settings";
import { Icon, Toast } from "~/ui/elements";
import { Asset, Institution } from "./fields";
import { revealOnHash } from "./reveal";

const copy = {
  arquivos: {
    title: "Novo arquivo",
    description: "Envie uma imagem PNG, JPEG ou WebP com texto alternativo.",
    cue: "Enviar arquivo",
    done: "Arquivo enviado.",
  },
  instituicoes: {
    title: "Nova instituição",
    description:
      "Cadastre o nome completo, a sigla e o identificador usado nos endereços.",
    cue: "Cadastrar instituição",
    done: "Instituição cadastrada.",
  },
};

export function Utilities({ state }: { state: EditorState }) {
  const upload = state.section === "arquivos";
  const action = useAction();
  const [saved, setSaved] = useState("");

  useEffect(revealOnHash, []);

  if (!upload && state.section !== "instituicoes") {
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
    <div className="settings-rows editor-utility">
      <ExpandSetting
        title={text.title}
        description={text.description}
        cue={text.cue}
        icon="plus"
        id="criar"
      >
        <form method="post" className="setting-form field-grid" onSubmit={submit}>
          {upload ? <Asset /> : <Institution />}
          <Commands
            label={upload ? text.cue : "Salvar instituição"}
            pending={action.pending}
            record={saved ? `/admin/${state.section}/${encodeURIComponent(saved)}` : ""}
          />
          <Toast {...action.notice} />
        </form>
      </ExpandSetting>
    </div>
  );
}

function Commands(props: { label: string; pending: boolean; record: string }) {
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
    </div>
  );
}

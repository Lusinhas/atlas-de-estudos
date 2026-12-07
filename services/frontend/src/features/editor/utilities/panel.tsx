import { type FormEvent, useState } from "react";
import { type EditorState, request, useAction } from "~/features/editor/session";
import { AtlasIcon, Icon, PanelSummary, Toast } from "~/ui/elements";
import { Asset, Institution } from "./fields";

export function Utilities({ state }: { state: EditorState }) {
  const upload = state.section === "arquivos";
  const institution = state.section === "instituicoes";
  const action = useAction();
  const [saved, setSaved] = useState("");

  if (!upload && !institution) {
    return null;
  }

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const body = new FormData(e.currentTarget);

    if (upload && !String(body.get("key") ?? "").trim()) {
      body.delete("key");
    }

    action.run(async () => {
      const resource = upload ? "assets" : "institutions";
      const payload = upload ? body : Object.fromEntries(body);
      const result = await request(resource, "POST", state.token ?? "", payload);
      setSaved(result.id);

      return upload ? "Arquivo enviado." : "Instituição cadastrada.";
    });
  }

  const title = upload ? "Enviar arquivo" : "Cadastrar instituição";
  const record = `/admin/${state.section}/${encodeURIComponent(saved)}`;

  return (
    <details className="editor-utility disclosure">
      <PanelSummary>
        <Icon name="plus" size={16} />
        <span>{title}</span>
        <AtlasIcon name="down" size={16} />
      </PanelSummary>
      <div className="disclosure-content">
        <form method="post" className="editor-form" onSubmit={submit}>
          <div className="editor-utility-fields">
            {upload ? <Asset /> : <Institution />}
          </div>
          <div className="actions">
            <button className="button primary" disabled={action.pending} type="submit">
              {institution ? "Salvar instituição" : title}
            </button>
            {saved && (
              <a className="button editor-saved" href={record}>
                Editar registro
              </a>
            )}
          </div>
          <Toast {...action.notice} />
        </form>
      </div>
    </details>
  );
}

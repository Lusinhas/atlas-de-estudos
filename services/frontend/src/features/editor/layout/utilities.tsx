import { type FormEvent, useState } from "react";
import { type EditorState, request, useAction } from "~/features/editor/session";
import { ButtonLink } from "~/ui/elements";

export function Utilities({ state }: { state: EditorState }) {
  const upload = state.section === "arquivos";
  const institution = state.section === "instituicoes";
  const action = useAction();
  const [saved, setSaved] = useState("");

  if (!upload && !institution) {
    return (
      <ButtonLink href={`/admin/${state.section}/novo`} primary>
        Criar registro
      </ButtonLink>
    );
  }

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const body = new FormData(e.currentTarget);

    if (upload && !String(body.get("key") ?? "").trim()) {
      body.delete("key");
    }

    action.run(async () => {
      const result = await request(
        upload ? "assets" : "institutions",
        "POST",
        state.token ?? "",
        upload ? body : Object.fromEntries(body),
      );
      setSaved(result.id);

      return upload ? "Arquivo enviado." : "Instituição cadastrada.";
    });
  }

  const title = upload ? "Enviar arquivo" : "Cadastrar instituição";

  return (
    <>
      <h2>{title}</h2>
      <form method="post" className="panel editor-form" onSubmit={submit}>
        {upload ? (
          <>
            <label>
              Chave no acervo
              <input name="key" />
            </label>
            <label>
              Arquivo
              <input
                name="file"
                type="file"
                required
                accept="image/png,image/jpeg,image/webp"
              />
            </label>
            <label>
              Texto alternativo
              <input name="alt" />
            </label>
          </>
        ) : (
          <>
            <label>
              Nome da instituição
              <input name="name" required />
            </label>
            <label>
              Sigla
              <input name="shortName" required />
            </label>
            <label>
              Identificador de URL
              <input name="slug" required />
            </label>
          </>
        )}
        <button className="button primary" disabled={action.pending} type="submit">
          {title}
        </button>
        {action.message && <p role="status">{action.message}</p>}
        {saved && (
          <ButtonLink href={`/admin/${state.section}/${encodeURIComponent(saved)}`}>
            Editar registro
          </ButtonLink>
        )}
      </form>
    </>
  );
}

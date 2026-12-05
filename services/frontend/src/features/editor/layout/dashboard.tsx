import {
  type EditorState,
  request,
  resources,
  useAction,
} from "~/features/editor/session";
import { ButtonLink, Icon } from "~/ui/elements";

export const descriptions: Record<string, string> = {
  aulas: "Consulte os materiais da Biblioteca.",
  questoes: "Confira o banco e as pistas de cada questão.",
  redacoes: "Consulte as propostas da Oficina de redação.",
  provas: "Consulte as edições e os cadernos publicados.",
  instituicoes: "Cadastre e consulte as bancas e instituições.",
  arquivos: "Consulte e envie os arquivos públicos do acervo.",
};

export function Dashboard({ state }: { state: EditorState }) {
  const action = useAction();
  return (
    <>
      <h2>Coleções editoriais</h2>
      <div className="editor-grid">
        {Object.entries(resources)
          .filter(([key]) => key !== "arquivos")
          .map(([key, [, name]]) => (
            <article className="panel" key={key}>
              <h3>{name}</h3>
              <p>{descriptions[key]}</p>
              <ButtonLink href={`/admin/${key}`}>
                Abrir {name.toLocaleLowerCase("pt-BR")}
              </ButtonLink>
            </article>
          ))}
      </div>
      <h2>Ferramentas do acervo</h2>
      <nav className="editor-tools" aria-label="Ferramentas do acervo">
        {(state.role === "admin" || !state.role) && (
          <ButtonLink href="/admin/estudantes">
            <Icon name="account" /> Contas e acesso
          </ButtonLink>
        )}
        <ButtonLink href="/admin/arquivos">
          <Icon name="book" /> Arquivos
        </ButtonLink>
        <ButtonLink href="/admin/transferir">
          <Icon name="download" /> Importação e exportação
        </ButtonLink>
        {state.studentSession && (
          <ButtonLink href="/conta">
            <Icon name="account" /> Minha conta
          </ButtonLink>
        )}
      </nav>
      {!state.studentSession && (
        <details className="panel editor-account">
          <summary>Conta editorial</summary>
          <p>Usuário conectado: {state.username}</p>
          <div className="actions">
            <button
              type="button"
              className="button"
              onClick={() =>
                action.run(async () => {
                  await request("logout", "POST", state.token ?? "");
                  location.assign("/admin");

                  return undefined;
                })
              }
            >
              Sair da administração
            </button>
            <ButtonLink href="/admin/conta">Alterar senha</ButtonLink>
          </div>
          {action.message && <p role="status">{action.message}</p>}
        </details>
      )}
    </>
  );
}

import { EditorDirectory } from "~/features/editor/navigation";
import {
  Account,
  type EditorState,
  request,
  useAction,
} from "~/features/editor/session";
import { ButtonLink, PanelSummary, Toast } from "~/ui/elements";
import { DrawIcon } from "~/ui/elements/symbols";

const userMark = "M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z M4.5 21v-2a7.5 6 0 0 1 15 0v2";

export function Dashboard({ state }: { state: EditorState }) {
  return (
    <>
      <EditorDirectory state={state} />
      <EditorAccount state={state} />
    </>
  );
}

export function EditorAccount({
  state,
  compact,
}: {
  state: EditorState;
  compact?: boolean;
}) {
  const action = useAction();
  const managesStudents = !state.role || state.role === "admin";
  const managesAccounts = state.section === "estudantes";

  return (
    <details
      className={
        compact
          ? "editor-account editor-account-menu"
          : "panel editor-account disclosure"
      }
    >
      <PanelSummary className="editor-account-summary">
        <span className="editor-account-name">
          <span className="editor-account-avatar">
            <DrawIcon stroke={userMark} size={compact ? 18 : 23} weight={1.65} />
          </span>
          <span>
            <small>{state.studentSession ? "Minha conta" : "Conta editorial"}</small>
            {!compact && <strong>{state.username}</strong>}
          </span>
        </span>
        <DrawIcon stroke="m6 9 6 6 6-6" size={16} weight={1.65} />
      </PanelSummary>
      <div className="disclosure-content editor-account-content">
        {!compact && !state.studentSession && state.token && (
          <Account token={state.token} inline />
        )}
        <div className="actions">
          {managesStudents && (
            <a
              className="button"
              href="/admin/estudantes"
              aria-current={managesAccounts ? "page" : undefined}
            >
              Contas e acesso
            </a>
          )}
          {state.studentSession ? (
            <ButtonLink href="/conta">Minha conta</ButtonLink>
          ) : (
            <>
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
              {compact && <ButtonLink href="/admin/conta">Alterar senha</ButtonLink>}
            </>
          )}
        </div>
      </div>
      <Toast {...action.notice} />
    </details>
  );
}

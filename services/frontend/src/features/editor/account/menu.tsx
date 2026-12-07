import { type EditorState, request, useAction } from "~/features/editor/session";
import { AtlasIcon, Icon, PanelSummary, Toast } from "~/ui/elements";
import { Account } from "./password";

export function EditorAccount({
  state,
  compact,
}: {
  state: EditorState;
  compact?: boolean;
}) {
  const action = useAction();
  const panel = compact
    ? "editor-account disclosure"
    : "panel editor-account disclosure";

  function leave() {
    action.run(async () => {
      await request("logout", "POST", state.token ?? "");
      location.assign("/admin");

      return undefined;
    });
  }

  return (
    <>
      <details className={panel} data-compact={compact || undefined}>
        <PanelSummary className="editor-account-summary">
          <span className="editor-account-avatar">
            <Icon name="user" size={18} />
          </span>
          <span className="editor-account-name">
            <small>{state.studentSession ? "Minha conta" : "Conta editorial"}</small>
            <strong>{state.username}</strong>
          </span>
          <AtlasIcon name="down" size={16} />
        </PanelSummary>
        <div className="disclosure-content">
          <div className="editor-account-body">
            {!compact && !state.studentSession && state.token && (
              <Account token={state.token} inline />
            )}
            <div className="editor-account-actions">
              {state.studentSession ? (
                <a className="button small" href="/conta">
                  <Icon name="account" size={16} />
                  Minha conta
                </a>
              ) : (
                <>
                  {compact && (
                    <a className="button small" href="/admin/conta">
                      <Icon name="key" size={16} />
                      Alterar senha
                    </a>
                  )}
                  <button
                    type="button"
                    className="button small quiet"
                    disabled={action.pending}
                    onClick={leave}
                  >
                    <Icon name="logout" size={16} />
                    Sair da administração
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </details>
      <Toast {...action.notice} />
    </>
  );
}

import { type EditorState, request, useAction } from "~/features/editor/session";
import { Icon, PanelSummary, Toast } from "~/ui/elements";
import { Account } from "./password";

interface AccountProps {
  state: EditorState;
  compact?: boolean;
}

export function EditorAccount({ state, compact }: AccountProps) {
  const action = useAction();
  const legacy = !state.studentSession;

  function leave() {
    action.run(async () => {
      await request("logout", "POST", state.token ?? "");
      location.assign("/admin");

      return undefined;
    });
  }

  return (
    <section className="board editor-account" data-compact={compact || undefined}>
      <details className="disclosure">
        <PanelSummary className="editor-account-summary">
          <span className="editor-account-avatar">
            <Icon name="user" size={16} />
          </span>
          <span className="editor-account-name">
            <small>{legacy ? "Conta editorial" : "Minha conta"}</small>
            <strong>{state.username}</strong>
          </span>
          <Icon name="down" size={16} />
        </PanelSummary>
        <div className="disclosure-content">
          {!compact && legacy && state.token && <Account token={state.token} inline />}
          <div className="board-row row-actions editor-account-actions">
            {legacy ? (
              <Session compact={compact} pending={action.pending} leave={leave} />
            ) : (
              <a className="button small" href="/conta">
                <Icon name="account" size={16} />
                Minha conta
              </a>
            )}
          </div>
        </div>
      </details>
      <Toast {...action.notice} />
    </section>
  );
}

interface SessionProps {
  compact?: boolean;
  pending: boolean;
  leave: () => void;
}

function Session({ compact, pending, leave }: SessionProps) {
  return (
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
        disabled={pending}
        onClick={leave}
      >
        <Icon name="logout" size={16} />
        Sair da administração
      </button>
    </>
  );
}

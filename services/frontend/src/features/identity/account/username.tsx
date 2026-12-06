import { AtSign, ChevronDown } from "lucide-react";
import { useState } from "react";
import { Action } from "~/features/identity/controls";
import { updateUsername } from "~/features/identity/session";
import { PanelSummary } from "~/ui/elements";

export function Username({
  initial,
  onChange,
}: {
  initial?: string | null;
  onChange: (username: string | null) => void;
}) {
  const [value, edit] = useState(initial ?? "");
  const [busy, setBusy] = useState(false);

  return (
    <details className="panel account-panel account-disclosure disclosure">
      <PanelSummary className="press-feedback">
        <span className="account-glyph">
          <AtSign aria-hidden="true" size={21} />
        </span>
        <span className="account-summary">
          Nome de usuário
          <small>Opcional. Você continua entrando com seu e-mail.</small>
        </span>
        <span className="account-summary-action">
          {initial ? "Editar" : "Adicionar"}{" "}
          <ChevronDown aria-hidden="true" size={16} />
        </span>
      </PanelSummary>
      <div className="disclosure-content">
        <Action
          label="Salvar nome de usuário"
          onBusy={setBusy}
          perform={async (data, signal) => {
            const name = String(data.get("username") ?? "").trim();
            const { username } = await updateUsername(name || null, signal);
            onChange(username);
            edit(username ?? "");
            return username ? "Nome de usuário salvo." : "Nome de usuário removido.";
          }}
        >
          <label>
            Nome de usuário
            <input
              name="username"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              disabled={busy}
              minLength={3}
              maxLength={32}
              pattern={"[A-Za-z0-9._\\-]{3,32}"}
              aria-describedby="perfil-nome-ajuda"
              value={value}
              onChange={(event) => edit(event.target.value)}
            />
          </label>
          <p id="perfil-nome-ajuda">
            Use de 3 a 32 letras de A a Z, números, pontos, hífens ou sublinhados. Para
            remover o nome, deixe o campo vazio e salve.
          </p>
        </Action>
      </div>
    </details>
  );
}

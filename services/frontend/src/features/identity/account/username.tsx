import { useState } from "react";
import { Action, Field } from "~/features/identity/controls";
import { updateUsername } from "~/features/identity/session";
import { ExpandSetting } from "~/features/identity/settings";

interface UsernameProps {
  initial?: string | null;
  onChange: (username: string | null) => void;
}

const rule =
  "Use de 3 a 32 letras de A a Z, números, pontos, hífens ou sublinhados. Para " +
  "remover o nome, deixe o campo vazio e salve.";

export function Username({ initial, onChange }: UsernameProps) {
  const [value, edit] = useState(initial ?? "");
  const [busy, setBusy] = useState(false);

  async function save(data: FormData, signal: AbortSignal) {
    const name = String(data.get("username") ?? "").trim();
    const { username } = await updateUsername(name || null, signal);
    onChange(username);
    edit(username ?? "");

    return username ? "Nome de usuário salvo." : "Nome de usuário removido.";
  }

  return (
    <ExpandSetting
      title="Nome de usuário"
      description={
        initial
          ? `Sua conta aparece como ${initial}. Você continua entrando com o e-mail.`
          : "Opcional. Você continua entrando com o e-mail."
      }
      cue={initial ? "Editar" : "Adicionar"}
    >
      <Action
        label="Salvar nome de usuário"
        onBusy={setBusy}
        perform={save}
        className="setting-form"
      >
        <Field
          label="Nome de usuário"
          name="username"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          disabled={busy}
          minLength={3}
          maxLength={32}
          pattern={"[A-Za-z0-9._\\-]{3,32}"}
          hint={rule}
          value={value}
          onChange={(event) => edit(event.target.value)}
        />
      </Action>
    </ExpandSetting>
  );
}

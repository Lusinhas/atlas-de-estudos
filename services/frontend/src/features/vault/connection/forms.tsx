import { useState } from "react";

export function ConnectForm({
  recover,
  busy,
  submit,
}: {
  recover?: boolean;
  busy: boolean;
  submit: (name: string, phrase?: string) => void;
}) {
  const [name, setName] = useState("Meu aparelho");
  const [phrase, setPhrase] = useState("");

  return (
    <form
      className="panel"
      method="post"
      onSubmit={(e) => {
        e.preventDefault();
        submit(name, recover ? phrase : undefined);
      }}
    >
      <h3>{recover ? "Já tenho uma frase" : "Este é meu primeiro aparelho"}</h3>
      <label>
        Nome deste aparelho
        <input
          required
          maxLength={80}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </label>
      {recover && (
        <label>
          Frase de sincronização
          <textarea
            required
            value={phrase}
            spellCheck={false}
            autoComplete="off"
            onChange={(e) => setPhrase(e.target.value)}
          />
        </label>
      )}
      <button
        type="submit"
        className={`button${recover ? "" : " primary"}`}
        disabled={busy}
      >
        {recover ? "Conectar com a frase" : "Criar cofre de sincronização"}
      </button>
    </form>
  );
}

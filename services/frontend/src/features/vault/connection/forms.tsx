import { useId, useState } from "react";
import type { HandleError } from "~/features/notebook/shared";
import { InvalidPhrase } from "~/features/vault/identity";
import { AtlasIcon } from "~/ui/elements";

export function ConnectForm({
  recover,
  busy,
  submit,
}: {
  recover?: boolean;
  busy: boolean;
  submit: (name: string, phrase: string | undefined, handleError: HandleError) => void;
}) {
  const [name, setName] = useState("Meu aparelho");
  const [phrase, setPhrase] = useState("");
  const [error, setError] = useState("");
  const errorId = useId();

  const phraseError: HandleError = (cause) => {
    if (!recover || !(cause instanceof InvalidPhrase)) {
      return false;
    }

    setError(cause.message);
    return true;
  };

  return (
    <form
      className="panel"
      method="post"
      onSubmit={(e) => {
        e.preventDefault();
        setError("");
        submit(name, recover ? phrase : undefined, phraseError);
      }}
    >
      <h3>
        <span className="nb-form-mark">
          <AtlasIcon name={recover ? "lock" : "devices"} size={19} />
        </span>
        {recover ? "Já tenho uma frase" : "Este é meu primeiro aparelho"}
      </h3>
      <label>
        Nome deste aparelho
        <input
          required
          maxLength={80}
          pattern={".*\\S.*"}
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
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
            onChange={(e) => {
              setPhrase(e.target.value);
              setError("");
            }}
          />
        </label>
      )}
      {error && (
        <p id={errorId} role="alert">
          {error}
        </p>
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

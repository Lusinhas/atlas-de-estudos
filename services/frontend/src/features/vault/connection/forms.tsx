import { useEffect, useId, useRef, useState } from "react";
import type { HandleError } from "~/features/notebook/shared";
import { InvalidPhrase } from "~/features/vault/identity";
import { AtlasIcon, Icon } from "~/ui/elements";

const steps = [
  "A frase é criada neste navegador.",
  "O caderno é cifrado antes de ir para o cofre.",
  "Os outros aparelhos se conectam com a mesma frase.",
];

type Props = {
  recover?: boolean;
  busy: boolean;
  submit: (name: string, phrase: string | undefined, handleError: HandleError) => void;
};

export function ConnectForm({ recover, busy, submit }: Props) {
  const [name, setName] = useState("Meu aparelho");
  const [phrase, setPhrase] = useState("");
  const [error, setError] = useState("");
  const field = useRef<HTMLTextAreaElement>(null);
  const errorId = useId();

  useEffect(() => {
    if (error) {
      field.current?.focus();
    }
  }, [error]);

  const phraseError: HandleError = (cause) => {
    if (!recover || !(cause instanceof InvalidPhrase)) {
      return false;
    }

    setError(cause.message);
    return true;
  };

  return (
    <form
      className="panel nb-connect-form"
      method="post"
      onSubmit={(e) => {
        e.preventDefault();

        if (busy) {
          return;
        }

        setError("");
        submit(name, recover ? phrase : undefined, phraseError);
      }}
    >
      <h3>{recover ? "Já tenho uma frase" : "Este é meu primeiro aparelho"}</h3>
      <p>
        {recover
          ? "Use a frase criada no outro aparelho para receber o mesmo caderno."
          : "Crie um cofre cifrado e receba a frase que conecta os outros aparelhos."}
      </p>
      {!recover && (
        <ol className="nb-connect-steps">
          {steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      )}
      <label>
        <span className="label">Nome deste aparelho</span>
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
          <span className="label">Frase de sincronização</span>
          <textarea
            ref={field}
            className="nb-phrase-input"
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
        <p id={errorId} role="alert" className="nb-field-error">
          <Icon name="error" size={16} />
          {error}
        </p>
      )}
      <button
        type="submit"
        className={recover ? "button" : "button primary"}
        aria-disabled={busy}
      >
        <AtlasIcon name={recover ? "key" : "lock"} size={16} />
        {recover ? "Conectar com a frase" : "Criar cofre de sincronização"}
      </button>
    </form>
  );
}

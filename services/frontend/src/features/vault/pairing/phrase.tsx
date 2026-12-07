import { useEffect, useId, useRef } from "react";
import { Icon } from "~/ui/elements";

type Props = {
  value: string;
  change: (value: string) => void;
  error: string;
};

export function PhraseField({ value, change, error }: Props) {
  const field = useRef<HTMLTextAreaElement>(null);
  const errorId = useId();

  useEffect(() => {
    if (error) {
      field.current?.focus();
    }
  }, [error]);

  return (
    <>
      <label className="nb-field">
        <span className="label">Frase de sincronização</span>
        <textarea
          ref={field}
          className="nb-phrase-input"
          required
          value={value}
          spellCheck={false}
          autoComplete="off"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          onChange={(e) => change(e.target.value)}
        />
      </label>
      {error && (
        <p id={errorId} role="alert" className="nb-field-error">
          <Icon name="error" size={16} />
          {error}
        </p>
      )}
    </>
  );
}

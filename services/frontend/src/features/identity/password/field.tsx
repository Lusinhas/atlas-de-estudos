import { useId, useState } from "react";
import { Icon } from "~/ui/elements";

import { type Length, minimum, Requirement, validate } from "./requirement";

interface SecretProps {
  label: string;
  name?: string;
  creating?: boolean;
}

export function Secret({ label, name = "password", creating = false }: SecretProps) {
  const [visible, reveal] = useState(false);
  const [length, setLength] = useState<Length>("empty");
  const id = useId();
  const hint = `${id}-length`;

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="secret-input">
        <input
          id={id}
          name={name}
          type={visible ? "text" : "password"}
          aria-describedby={creating ? hint : undefined}
          autoComplete={creating ? "new-password" : "current-password"}
          minLength={creating ? minimum : undefined}
          onInput={
            creating
              ? ({ currentTarget }) => setLength(validate(currentTarget))
              : undefined
          }
          required
        />
        <button
          type="button"
          aria-label={visible ? "Ocultar senha" : "Mostrar senha"}
          aria-controls={id}
          onClick={() => reveal(!visible)}
        >
          <span key={visible ? "hide" : "show"} className="arrive">
            <Icon name={visible ? "hide" : "show"} size={16} />
          </span>
        </button>
      </div>
      {creating && <Requirement id={hint} state={length} />}
    </div>
  );
}

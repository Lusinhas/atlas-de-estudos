import { useId, useRef, useState } from "react";
import { Icon } from "~/ui/elements";

import { minimum, Requirement } from "./requirement";
import { useRule } from "./rule";
import { useSteadySheet } from "./sheet";

interface SecretProps {
  label: string;
  name?: string;
  creating?: boolean;
}

export function Secret({ label, name = "password", creating = false }: SecretProps) {
  const [visible, reveal] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  const rule = useRule();
  const id = useId();
  const hint = `${id}-length`;
  useSteadySheet(field, creating);

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="secret-input">
        <input
          ref={field}
          id={id}
          name={name}
          type={visible ? "text" : "password"}
          aria-describedby={creating ? hint : undefined}
          autoComplete={creating ? "new-password" : "current-password"}
          minLength={creating ? minimum : undefined}
          onInput={creating ? rule.input : undefined}
          onInvalid={creating ? rule.invalid : undefined}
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
      {creating && <Requirement id={hint} {...rule.view} />}
    </div>
  );
}

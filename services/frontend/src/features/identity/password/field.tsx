import { Eye, EyeOff } from "lucide-react";
import { useId, useState } from "react";
import { type Length, minimum, Requirement, validate } from "./requirement";

export function Secret({
  label,
  name = "password",
  creating = false,
}: {
  label: string;
  name?: string;
  creating?: boolean;
}) {
  const [visible, reveal] = useState(false);
  const [length, setLength] = useState<Length>("empty");
  const id = useId();
  const hint = `${id}-length`;
  const Glyph = visible ? EyeOff : Eye;

  return (
    <div className="secret-field">
      <label htmlFor={id}>{label}</label>
      <div>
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
            <Glyph size={19} aria-hidden="true" />
          </button>
        </div>
        {creating && <Requirement id={hint} state={length} />}
      </div>
    </div>
  );
}

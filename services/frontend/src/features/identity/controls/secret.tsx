import { Eye, EyeOff } from "lucide-react";
import { useId, useState } from "react";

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
  const id = useId();
  const hint = creating ? `${id}-length` : undefined;
  const Glyph = visible ? EyeOff : Eye;

  return (
    <div className="secret-field">
      <div className="secret-heading">
        <label htmlFor={id}>{label}</label>
        {creating && <small id={hint}>Mínimo de 12 caracteres</small>}
      </div>
      <div>
        <input
          id={id}
          name={name}
          type={visible ? "text" : "password"}
          aria-describedby={hint}
          autoComplete={creating ? "new-password" : "current-password"}
          minLength={creating ? 12 : undefined}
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
    </div>
  );
}

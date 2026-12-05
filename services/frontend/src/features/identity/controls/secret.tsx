import { Eye, EyeOff } from "lucide-react";
import { type ReactNode, useId, useState } from "react";

export function Secret({
  label,
  action,
  name = "password",
  creating = false,
}: {
  label: string;
  action?: ReactNode;
  name?: string;
  creating?: boolean;
}) {
  const [visible, reveal] = useState(false);
  const id = useId();
  const Glyph = visible ? EyeOff : Eye;

  return (
    <div className="secret-field">
      <div className="secret-label">
        <label htmlFor={id}>{label}</label>
        {action}
      </div>
      <div>
        <input
          id={id}
          name={name}
          type={visible ? "text" : "password"}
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

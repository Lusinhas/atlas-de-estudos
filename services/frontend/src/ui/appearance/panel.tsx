import { Icon } from "~/ui/elements/icons";

const choices = [
  ["light", "Claro", "light"],
  ["dark", "Escuro", "dark"],
  ["system", "Sistema", "system"],
] as const;

export function Appearance({ name }: { name: string }) {
  return (
    <div className="appearance">
      <fieldset className="appearance-themes">
        <legend className="menu-label">Aparência</legend>
        <div className="segmented">
          {choices.map(([value, label, icon]) => (
            <label key={value}>
              <input type="radio" name={name} value={value} data-theme-choice="" />
              <Icon name={icon} size={16} />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <p className="menu-label" id={`${name}-animacoes`}>
        Animações
      </p>
      <button
        type="button"
        className="motion-toggle"
        data-motion-toggle=""
        aria-describedby={`${name}-animacoes`}
      >
        <span className="motion-glyph" aria-hidden="true" />
        <span className="swap">
          <span className="motion-pause">Pausar animações</span>
          <span className="motion-resume">Retomar animações</span>
        </span>
      </button>
    </div>
  );
}

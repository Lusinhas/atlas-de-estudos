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
        <Choices name={name} />
      </fieldset>
      <p className="menu-label" id={`${name}-animacoes`}>
        Animações
      </p>
      <MotionToggle describedBy={`${name}-animacoes`} />
    </div>
  );
}

export function ThemeChoice({ name }: { name: string }) {
  const title = `${name}-titulo`;

  return (
    <div className="appearance-row">
      <span className="appearance-title" id={title}>
        <Icon name="appearance" size={16} />
        Aparência
      </span>
      <Choices name={name} labelledBy={title} compact />
    </div>
  );
}

export function MotionToggle({
  describedBy,
  row,
}: {
  describedBy?: string;
  row?: boolean;
}) {
  return (
    <button
      type="button"
      className={row ? "menu-item motion-toggle motion-row" : "motion-toggle"}
      data-motion-toggle=""
      aria-describedby={describedBy}
    >
      <span className="motion-glyph" aria-hidden="true" />
      <span className="swap">
        <span className="motion-pause">Pausar animações</span>
        <span className="motion-resume">Retomar animações</span>
      </span>
    </button>
  );
}

interface ChoicesProps {
  name: string;
  labelledBy?: string;
  compact?: boolean;
}

function Choices({ name, labelledBy, compact }: ChoicesProps) {
  return (
    <div
      className={compact ? "segmented compact" : "segmented"}
      role="radiogroup"
      aria-labelledby={labelledBy}
    >
      {choices.map(([value, label, icon]) => (
        <label key={value} title={compact ? label : undefined}>
          <input type="radio" name={name} value={value} data-theme-choice="" />
          <Icon name={icon} size={16} />
          <span className={compact ? "visually-hidden" : undefined}>{label}</span>
        </label>
      ))}
    </div>
  );
}

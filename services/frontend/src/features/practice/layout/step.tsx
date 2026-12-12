import type { ReactNode } from "react";
import { Icon } from "~/ui/elements";

interface StepProps {
  icon?: string;
  detail?: ReactNode;
  children: ReactNode;
}

interface MoveProps {
  href: string;
  children: ReactNode;
  tone?: "primary" | "quiet";
  icon?: string;
}

export function NextStep({ detail, icon, children }: StepProps) {
  return (
    <nav
      className="pr-panel pr-next"
      aria-labelledby="proximo-passo"
      data-compact={!!icon || undefined}
    >
      <header className="sheet-head">
        {icon && <Icon name={icon} size={22} />}
        <h2 id="proximo-passo">Próximo passo</h2>
        {detail && <p>{detail}</p>}
      </header>
      <div className="pr-next-actions">{children}</div>
    </nav>
  );
}

export function Move({ href, children, tone, icon }: MoveProps) {
  return (
    <a className={tone ? `button ${tone}` : "button"} href={href}>
      {icon && <Icon name={icon} size={16} />}
      {children}
      {!icon && <Icon name="arrow" size={16} />}
    </a>
  );
}

import type { ReactNode } from "react";
import { Icon } from "~/ui/elements";

interface StepProps {
  label: string;
  title: string;
  icon?: string;
}

export function Step({ href, ...step }: StepProps & { href: string }) {
  const end = step.icon !== "back" && <Icon name="arrow" size={16} />;

  return (
    <a className="st-row st-step" href={href}>
      <Content {...step} end={end} />
    </a>
  );
}

export function Content({ label, title, icon, end }: StepProps & { end: ReactNode }) {
  return (
    <>
      <span className="st-index" aria-hidden="true">
        {icon && <Icon name={icon} size={16} />}
      </span>
      <span className="st-text">
        <small>{label}</small>
        <strong>{title}</strong>
      </span>
      <span className="st-cue" aria-hidden="true">
        {end}
      </span>
    </>
  );
}

import type { ReactNode } from "react";
import { Prose } from "~/ui/content/prose";
import { Icon } from "~/ui/elements";

export interface StepProps {
  title: string;
  icon: string;
  label?: string;
  detail?: string;
}

export function Step({ href, ...step }: StepProps & { href: string }) {
  return (
    <a className="st-row st-step" href={href} data-invert="">
      <Content {...step} end={<Icon name="next" size={16} />} />
    </a>
  );
}

export function Content({
  label,
  title,
  icon,
  detail,
  end,
}: StepProps & { end: ReactNode }) {
  return (
    <>
      <span className="st-index" aria-hidden="true">
        <Icon name={icon} size={16} />
      </span>
      <span className="st-text">
        {label && <small>{label}</small>}
        <strong>{title}</strong>
        {detail && (
          <span className="st-step-detail">
            <Prose compact="label" text={detail} />
          </span>
        )}
      </span>
      <span className="st-cue" aria-hidden="true">
        {end}
      </span>
    </>
  );
}

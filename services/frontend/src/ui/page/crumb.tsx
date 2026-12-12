import { Fragment } from "react";
import { Icon } from "~/ui/elements/icons";

export interface CrumbStep {
  label: string;
  href?: string;
}

interface StepProps {
  step: CrumbStep;
  current: boolean;
  parent: boolean;
}

export function Crumb({ trail }: { trail: CrumbStep[] }) {
  const steps: CrumbStep[] = [{ label: "Início", href: "/" }, ...trail];
  const last = steps.length - 1;
  const parent = steps.findLastIndex((step) => step.href);

  if (trail.length < 2 && !trail[0]?.href) {
    return null;
  }

  return (
    <nav className="crumb" aria-label="Caminho da página">
      {steps.map((step, index) => (
        <Fragment key={step.href ?? step.label}>
          {index > 0 && <span aria-hidden="true">/</span>}
          <Step step={step} current={index === last} parent={index === parent} />
        </Fragment>
      ))}
    </nav>
  );
}

function Step({ step, current, parent }: StepProps) {
  if (step.href && parent) {
    return (
      <a href={step.href} className="crumb-up">
        <Icon name="back" size={16} />
        {step.label}
      </a>
    );
  }

  if (step.href) {
    return <a href={step.href}>{step.label}</a>;
  }

  return <span aria-current={current ? "page" : undefined}>{step.label}</span>;
}

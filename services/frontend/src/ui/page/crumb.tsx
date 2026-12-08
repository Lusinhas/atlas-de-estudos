import { Fragment } from "react";

export interface CrumbStep {
  label: string;
  href?: string;
}

interface StepProps {
  step: CrumbStep;
  current: boolean;
}

export function Crumb({ trail }: { trail: CrumbStep[] }) {
  const steps: CrumbStep[] = [{ label: "Início", href: "/" }, ...trail];
  const last = steps.length - 1;

  if (trail.length < 2 && !trail[0]?.href) {
    return null;
  }

  return (
    <nav className="crumb" aria-label="Caminho da página">
      {steps.map((step, index) => (
        <Fragment key={step.href ?? step.label}>
          {index > 0 && <span aria-hidden="true">/</span>}
          <Step step={step} current={index === last} />
        </Fragment>
      ))}
    </nav>
  );
}

function Step({ step, current }: StepProps) {
  if (step.href) {
    return <a href={step.href}>{step.label}</a>;
  }

  return <span aria-current={current ? "page" : undefined}>{step.label}</span>;
}

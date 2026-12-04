import { Fragment } from "react";
import { Link } from "react-router";

type Step = readonly [href: string | undefined, title: string];

export function Breadcrumb({ steps }: { steps: readonly Step[] }) {
  return (
    <nav className="crumb" aria-label="Caminho da página">
      {steps.map(([href, title], index) => (
        <Fragment key={href ?? title}>
          {index > 0 && <span aria-hidden="true">/</span>}
          {href ? (
            <Link to={href} viewTransition>
              {title}
            </Link>
          ) : (
            <span>{title}</span>
          )}
        </Fragment>
      ))}
    </nav>
  );
}

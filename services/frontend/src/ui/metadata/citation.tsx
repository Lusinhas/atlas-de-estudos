import { Link, useInRouterContext } from "react-router";

import { Icon } from "../symbols";

type Destination = { to: string; href?: never } | { to?: never; href?: string };

interface Props {
  caption: string;
  label: string;
  destination: Destination;
  icon?: "question" | "exam";
}

export function Citation({ caption, label, destination, icon }: Props) {
  const routed = useInRouterContext();
  const { to, href } = destination;
  const content = (
    <>
      <span className="citationMark">
        <Icon name={icon ?? (to ? "question" : "exam")} size={18} />
      </span>
      <span className="citationText">
        <span className="citationCaption">{caption}</span>
        <strong>{label}</strong>
      </span>
      {(to || href) && <Icon name="arrow" size={16} />}
    </>
  );

  if (to && routed) {
    return (
      <Link className="citationLink" to={to} viewTransition>
        {content}
      </Link>
    );
  }

  if (to) {
    return (
      <a className="citationLink" href={to}>
        {content}
      </a>
    );
  }

  if (href) {
    return (
      <a
        className="citationLink"
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${caption}: ${label} (abre em nova aba)`}
      >
        {content}
      </a>
    );
  }

  return <span className="citationNote">{content}</span>;
}

import type { ReactNode } from "react";
import { keyed } from "~/ui/common/keys";
import { type Model, Scene } from "~/ui/scene";

type Heading = {
  children?: ReactNode;
  title: string;
  description?: ReactNode;
  eyebrow?: ReactNode;
  meta?: string[];
  actions?: ReactNode;
  icon?: Model;
  art?: ReactNode;
  badge?: ReactNode;
  area?: string;
  cover?: boolean;
  titleId?: string;
  focusable?: boolean;
};

export function PageHeader(props: Heading) {
  const { title, description, eyebrow, meta, icon, art, area } = props;

  return (
    <header
      className="masthead"
      data-area={area}
      data-illustrated={icon || art ? true : undefined}
    >
      <div className="masthead-copy">
        {props.badge}
        {eyebrow && <span className="eyebrow signal">{eyebrow}</span>}
        <h1 id={props.titleId} tabIndex={props.focusable ? -1 : undefined}>
          {title}
        </h1>
        {description && <p>{description}</p>}
        {meta && <PageMeta items={meta} />}
        {props.children}
      </div>
      {props.actions && <div className="masthead-actions">{props.actions}</div>}
      <Art art={art} icon={icon} />
    </header>
  );
}

export function PageMeta({ items }: { items: string[] }) {
  if (items.length === 0) {
    return null;
  }

  return (
    <p className="masthead-meta">
      {keyed(items).map(({ key, value }) => (
        <span key={key}>{emphasize(value)}</span>
      ))}
    </p>
  );
}

function emphasize(value: string) {
  const pair = /^(.+?):\s+(.+)$/.exec(value);
  const count = /^(\d[\d.,]*)(\s.+)$/.exec(value);

  if (pair) {
    return [`${pair[1]}: `, <strong key="valor">{pair[2]}</strong>];
  }

  return count ? [<strong key="numero">{count[1]}</strong>, count[2]] : value;
}

function Art({ art, icon }: { art?: ReactNode; icon?: Model }) {
  if (!art && !icon) {
    return null;
  }

  return (
    <div className="masthead-art" aria-hidden="true">
      {art ?? (icon && <Scene model={icon} still size={64} />)}
    </div>
  );
}

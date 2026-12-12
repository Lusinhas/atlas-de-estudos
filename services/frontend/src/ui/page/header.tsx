import type { ReactNode } from "react";
import { keyed } from "~/ui/common/keys";
import { Icon } from "~/ui/elements/icons";
import { Emblem } from "~/ui/emblem";
import type { Model } from "~/ui/scene";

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
  cover?: string;
  titleId?: string;
  focusable?: boolean;
};

export function PageHeader(props: Heading) {
  const { title, description, eyebrow, meta, icon, art, area } = props;

  return (
    <header
      className="masthead"
      data-cover={props.cover}
      data-area={area}
      data-illustrated={icon || art ? true : undefined}
    >
      <div className="masthead-copy">
        {props.badge}
        {eyebrow && <span className="eyebrow signal">{eyebrow}</span>}
        <h1 id={props.titleId} tabIndex={props.focusable ? -1 : undefined}>
          {props.cover && (
            <span className="cover-mark" aria-hidden="true">
              <Icon name={props.cover} size={28} />
            </span>
          )}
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
      {art ??
        (icon && (
          <Emblem sources={[{ kind: "preset", name: icon }]} size={72} decorative />
        ))}
    </div>
  );
}

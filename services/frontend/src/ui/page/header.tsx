import type { ReactNode } from "react";
import { keyed } from "~/ui/common/keys";
import { Illustration } from "~/ui/elements/art";

type Heading = {
  children?: ReactNode;
  title: string;
  description?: ReactNode;
  eyebrow?: ReactNode;
  meta?: string[];
  actions?: ReactNode;
  image?: string;
  art?: ReactNode;
  badge?: ReactNode;
  area?: string;
  cover?: boolean;
  titleId?: string;
  focusable?: boolean;
};

export function PageHeader(props: Heading) {
  const { title, description, eyebrow, meta, image, art, area, cover } = props;

  return (
    <header
      className="masthead"
      data-area={area}
      data-illustrated={image || art ? true : undefined}
      data-cover={(image && cover) || undefined}
    >
      <div className="masthead-copy">
        {props.badge}
        {eyebrow && <span className="eyebrow signal">{eyebrow}</span>}
        <h1 id={props.titleId} tabIndex={props.focusable ? -1 : undefined}>
          {title}
        </h1>
        {description && <p>{description}</p>}
        {meta && meta.length > 0 && <Meta items={meta} />}
        {props.children}
      </div>
      {props.actions && <div className="masthead-actions">{props.actions}</div>}
      <Art art={art} image={image} />
    </header>
  );
}

function Meta({ items }: { items: string[] }) {
  return (
    <p className="masthead-meta">
      {keyed(items).map(({ key, value }) => (
        <span key={key}>{value}</span>
      ))}
    </p>
  );
}

function Art({ art, image }: { art?: ReactNode; image?: string }) {
  if (art) {
    return (
      <div className="masthead-art" aria-hidden="true">
        {art}
      </div>
    );
  }

  return image ? (
    <Illustration key={image} src={image} as="div" className="masthead-art" />
  ) : null;
}

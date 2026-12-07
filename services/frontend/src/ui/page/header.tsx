import type { ReactNode } from "react";
import { Illustration } from "~/ui/elements/art";

type Heading = {
  children?: ReactNode;
  title: string;
  description?: ReactNode;
  eyebrow?: ReactNode;
  image?: string;
  art?: ReactNode;
  badge?: ReactNode;
  area?: string;
  cover?: boolean;
  titleId?: string;
  focusable?: boolean;
};

export function PageHeader({
  title,
  description,
  eyebrow,
  image,
  art,
  badge,
  area,
  cover,
  titleId,
  focusable,
  children,
}: Heading) {
  return (
    <header
      className="masthead"
      data-area={area}
      data-illustrated={image || art ? true : undefined}
      data-cover={(image && cover) || undefined}
    >
      <div className="masthead-copy">
        {badge}
        {eyebrow && <span className="eyebrow signal">{eyebrow}</span>}
        <h1 id={titleId} tabIndex={focusable ? -1 : undefined}>
          {title}
        </h1>
        {description && <p>{description}</p>}
        {children}
      </div>
      {art && (
        <div className="masthead-art" aria-hidden="true">
          {art}
        </div>
      )}
      {image && !art && (
        <Illustration key={image} src={image} as="div" className="masthead-art" />
      )}
    </header>
  );
}

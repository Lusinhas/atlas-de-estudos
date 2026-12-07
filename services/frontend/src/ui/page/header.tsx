import type { ReactNode } from "react";
import { Illustration } from "~/ui/elements/art";

type Heading = {
  children?: ReactNode;
  title: string;
  description?: ReactNode;
  eyebrow?: ReactNode;
  image?: string;
  area?: string;
  cover?: boolean;
};

export function PageHeader({
  title,
  description,
  eyebrow,
  image,
  area,
  cover,
  children,
}: Heading) {
  return (
    <header
      className="masthead"
      data-area={area}
      data-illustrated={image ? true : undefined}
      data-cover={(image && cover) || undefined}
    >
      <div className="masthead-copy">
        {eyebrow && <span className="eyebrow signal">{eyebrow}</span>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
        {children}
      </div>
      {image && (
        <Illustration key={image} src={image} as="div" className="masthead-art" />
      )}
    </header>
  );
}

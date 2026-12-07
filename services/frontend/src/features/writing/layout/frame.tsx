import { Children, type ReactNode } from "react";
import { Crumb } from "~/ui/common";
import { PageHeader } from "~/ui/elements";

interface FrameProps {
  label: string;
  back?: string;
  children: ReactNode;
}

export function WritingFrame({ label, back, children }: FrameProps) {
  return (
    <div className="wrap page writing" data-area="writing">
      <Crumb label={label} href={back} />
      {children}
    </div>
  );
}

interface MastheadProps {
  eyebrow: string;
  title: string;
  description?: string;
  art?: string;
  children?: ReactNode;
}

export function Masthead({
  eyebrow,
  title,
  description,
  art,
  children,
}: MastheadProps) {
  return (
    <PageHeader
      area="writing"
      eyebrow={eyebrow}
      title={title}
      description={description}
      image={art && `/art/sections/${art}`}
    >
      {children}
    </PageHeader>
  );
}

export function Meta({ items }: { items: ReactNode[] }) {
  return (
    <div className="meta">
      {Children.map(items.filter(Boolean), (item) => (
        <span>{item}</span>
      ))}
    </div>
  );
}

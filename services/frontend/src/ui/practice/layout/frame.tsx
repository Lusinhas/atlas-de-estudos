import { createContext, type ReactNode, useContext } from "react";
import { Crumb } from "~/ui/common";
import { PageHeader } from "~/ui/elements";

export const PracticeArea = createContext<string | undefined>(undefined);

interface FrameProps {
  label: string;
  back?: string;
  children: ReactNode;
}

export function Frame({ label, back, children }: FrameProps) {
  const area = useContext(PracticeArea);

  return (
    <div className="wrap page practice" data-area={area}>
      <Crumb label={label} href={back} />
      {children}
    </div>
  );
}

interface BannerProps {
  title: string;
  description: string;
  eyebrow?: ReactNode;
  art?: string;
  compact?: boolean;
  children?: ReactNode;
}

export function Banner({
  title,
  description,
  eyebrow,
  art,
  compact,
  children,
}: BannerProps) {
  return (
    <div className="pr-banner" data-compact={compact || undefined}>
      <PageHeader
        title={title}
        description={description}
        eyebrow={eyebrow}
        image={art ? `/art/sections/${art}` : undefined}
      >
        {children}
      </PageHeader>
    </div>
  );
}

export function Outside({
  href,
  children,
  primary,
  label,
}: {
  href?: string;
  children: ReactNode;
  primary?: boolean;
  label?: string;
}) {
  if (!href || !/^https?:\/\//i.test(href)) {
    return null;
  }

  return (
    <a
      href={href}
      aria-label={label}
      target="_blank"
      rel="noreferrer"
      className={primary ? "button primary" : "button"}
    >
      {children}
    </a>
  );
}

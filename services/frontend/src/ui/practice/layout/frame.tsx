import { createContext, type ReactNode, useContext } from "react";
import { PageHeader } from "~/ui/elements";
import { Crumb } from "~/ui/page";
import { webAddress } from "./text";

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
      <Crumb trail={[{ label, href: back }]} />
      {children}
    </div>
  );
}

interface BannerProps {
  title: string;
  description?: ReactNode;
  eyebrow?: ReactNode;
  art?: string;
  children?: ReactNode;
}

export function Banner({ title, description, eyebrow, art, children }: BannerProps) {
  return (
    <div className="pr-banner">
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

interface OutsideProps {
  href?: string;
  children: ReactNode;
  primary?: boolean;
  label?: string;
}

export function Outside({ href, children, primary, label }: OutsideProps) {
  const address = webAddress(href);

  if (!address) {
    return null;
  }

  return (
    <a
      href={address}
      aria-label={label}
      target="_blank"
      rel="noreferrer"
      className={primary ? "button primary" : "button"}
    >
      {children}
    </a>
  );
}

import { createContext, type ReactNode, useContext } from "react";
import { PageHeader } from "~/ui/elements";
import { Crumb, type CrumbStep } from "~/ui/page";
import { webAddress } from "./text";

export const PracticeArea = createContext<string | undefined>(undefined);

type Fact = string | number | false | null | undefined;

interface FrameProps {
  trail?: CrumbStep[];
  kind?: "practice" | "writing";
  mode?: string;
  children: ReactNode;
}

interface HeadProps {
  title: string;
  description?: ReactNode;
  meta?: Fact[];
  actions?: ReactNode;
  art?: string;
  children?: ReactNode;
}

interface OutsideProps {
  href?: string;
  children: ReactNode;
  primary?: boolean;
  label?: string;
}

export function Frame({ trail = [], kind = "practice", mode, children }: FrameProps) {
  const area = useContext(PracticeArea);

  return (
    <div className={`wrap page ${kind}`} data-area={area} data-mode={mode}>
      {trail.length > 0 && <Crumb trail={trail} />}
      {children}
    </div>
  );
}

export function Head({ title, description, meta, actions, art, children }: HeadProps) {
  const facts = (meta ?? []).filter((fact) => fact || fact === 0).map(String);

  return (
    <div className="pr-banner">
      <PageHeader
        title={title}
        description={description}
        meta={facts}
        actions={actions}
        image={art ? `/art/sections/${art}` : undefined}
      >
        {children}
      </PageHeader>
    </div>
  );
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

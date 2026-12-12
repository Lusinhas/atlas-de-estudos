import type { ReactNode } from "react";
import type { CrumbStep } from "~/ui/page";
import { Crumb } from "~/ui/page";

interface FrameProps {
  wide?: boolean;
  children: ReactNode;
}

interface HeadProps {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  trail?: CrumbStep[];
  titleId?: string;
  children?: ReactNode;
}

export function SettingsFrame({ wide, children }: FrameProps) {
  return (
    <div className="wrap page settings-page" data-width={wide ? "wide" : undefined}>
      {children}
    </div>
  );
}

export function SettingsHead(props: HeadProps) {
  const { title, description, actions, trail, titleId } = props;

  return (
    <header className="settings-head graph-paper" data-trail={trail ? "" : undefined}>
      {trail && <Crumb trail={trail} />}
      <div className="settings-head-copy">
        <h1 id={titleId} tabIndex={titleId ? -1 : undefined}>
          {title}
        </h1>
        {description && <p>{description}</p>}
      </div>
      {actions && <div className="settings-head-actions">{actions}</div>}
      {props.children}
    </header>
  );
}

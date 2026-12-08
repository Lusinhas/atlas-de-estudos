import { type ReactNode, useEffect, useRef } from "react";
import { Icon } from "~/ui/elements";

import { type Scene, scenes } from "./route";

interface PanelProps {
  title: string;
  scene: Scene;
  back?: string;
  step?: string;
  description?: ReactNode;
  children: ReactNode;
}

export function IdentityBack({ href }: { href: string }) {
  return (
    <nav className="identity-trail" aria-label="Retorno">
      <a className="identity-back" href={href}>
        <Icon name="back" size={16} />
        {href === "/" ? "Voltar ao início" : "Voltar para o login"}
      </a>
    </nav>
  );
}

export function IdentityPanel(props: PanelProps) {
  const { title, scene, back, step, description, children } = props;
  const frame = useTitle(title);

  return (
    <div ref={frame} className="wrap page identity">
      <div className="identity-card">
        {back && <IdentityBack href={back} />}
        <header className="identity-head">
          <span className="identity-mark" aria-hidden="true">
            <Icon name={scenes[scene].icon} size={20} />
          </span>
          <h1 id="identity-title" tabIndex={-1}>
            {title}
          </h1>
          {description && <p>{description}</p>}
        </header>
        <div className="identity-content">
          <div className="identity-step" key={step ?? title}>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

function useTitle(title: string) {
  const frame = useRef<HTMLDivElement>(null);
  const previous = useRef(title);

  useEffect(() => {
    document.title = `${title} · Atlas de Estudos`;

    if (title === previous.current) {
      return;
    }

    frame.current?.querySelector<HTMLElement>("#identity-title")?.focus({
      preventScroll: true,
    });
    previous.current = title;
  }, [title]);

  return frame;
}

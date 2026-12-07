import { type ReactNode, useEffect, useRef } from "react";
import { Icon, PageHeader } from "~/ui/elements";
import { Crumb } from "~/ui/page";

import { type Scene, scenes } from "./route";

interface PanelProps {
  title: string;
  scene: Scene;
  back?: string;
  step?: string;
  children: ReactNode;
}

export function IdentityBack({ href }: { href: string }) {
  return (
    <nav className="crumb identity-trail" aria-label="Retorno">
      <a className="identity-back" href={href}>
        <Icon name="back" size={16} />
        {href === "/" ? "Voltar ao início" : "Voltar para o login"}
      </a>
    </nav>
  );
}

export function IdentityPanel({ title, scene, back, step, children }: PanelProps) {
  const { flow, art } = scenes[scene];
  const frame = useTitle(title);

  return (
    <div ref={frame} className="wrap page identity">
      {back ? <IdentityBack href={back} /> : <Crumb trail={[{ label: title }]} />}
      <PageHeader
        eyebrow={flow}
        title={title}
        image={art}
        titleId="identity-title"
        focusable
      />
      <div className="identity-content">
        <div className="identity-step" key={step ?? title}>
          {children}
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

    const heading = frame.current?.querySelector<HTMLElement>(".masthead h1");
    heading?.focus({ preventScroll: true });
    previous.current = title;
  }, [title]);

  return frame;
}

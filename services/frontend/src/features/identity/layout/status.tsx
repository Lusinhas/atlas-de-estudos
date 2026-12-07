import { type ReactNode, useEffect, useRef } from "react";
import { Icon, Illustration } from "~/ui/elements";

import { type Scene, scenes } from "./route";

interface PanelProps {
  title: string;
  scene: Scene;
  icon: string;
  back?: string;
  step?: string;
  children: ReactNode;
}

export function IdentityBack({ href }: { href: string }) {
  return (
    <a className="button quiet small identity-back" href={href}>
      <Icon name="back" size={16} />
      {href === "/" ? "Voltar ao início" : "Voltar para o login"}
    </a>
  );
}

export function IdentityPanel({
  title,
  scene,
  icon,
  back,
  step,
  children,
}: PanelProps) {
  const { flow, art } = scenes[scene];
  const heading = useRef<HTMLHeadingElement>(null);
  const previous = useRef(title);

  useEffect(() => {
    document.title = `${title} · Atlas de Estudos`;
    if (title !== previous.current) {
      heading.current?.focus({ preventScroll: true });
      previous.current = title;
    }
  }, [title]);

  return (
    <div className="wrap identity">
      {back && <IdentityBack href={back} />}
      <section className="window identity-card" aria-labelledby="identity-title">
        <p className="window-title">
          <Icon name={icon} size={16} />
          {flow}
        </p>
        <div className="identity-frame">
          <div className="identity-content">
            <h1 id="identity-title" ref={heading} tabIndex={-1}>
              {title}
            </h1>
            <div className="identity-step" key={step ?? title}>
              {children}
            </div>
          </div>
          <Illustration
            key={art}
            src={art}
            as="div"
            className="identity-visual"
            priority
          />
        </div>
      </section>
    </div>
  );
}

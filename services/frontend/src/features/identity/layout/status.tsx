import type { LucideIcon } from "lucide-react";
import { type ReactNode, useEffect, useRef } from "react";
import { Icon } from "~/ui/elements";

export function IdentityPanel({
  title,
  icon: Emblem,
  back,
  children,
}: {
  title: string;
  icon: LucideIcon;
  back?: boolean;
  children: ReactNode;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  const previous = useRef(title);

  useEffect(() => {
    document.title = `${title} · Atlas de Estudos`;
    if (title !== previous.current) {
      heading.current?.focus();
      previous.current = title;
    }
  }, [title]);

  return (
    <div className="wrap identity identity-flow">
      {back && (
        <a className="identity-back" href="/">
          <Icon name="back" size={16} /> Voltar ao início
        </a>
      )}
      <section className="panel identity-panel" aria-labelledby="identity-title">
        <header className="identity-heading">
          <span aria-hidden="true">
            <Emblem size={26} strokeWidth={1.8} />
          </span>
          <h1 id="identity-title" ref={heading} tabIndex={-1}>
            {title}
          </h1>
        </header>
        {children}
      </section>
    </div>
  );
}

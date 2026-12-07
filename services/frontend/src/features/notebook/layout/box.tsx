import type { ReactNode, RefObject } from "react";

type Props = {
  id: string;
  title: string;
  heading?: RefObject<HTMLHeadingElement | null>;
  meta?: ReactNode;
  className?: string;
  children?: ReactNode;
};

export function Box({ id, title, heading, meta, className, children }: Props) {
  return (
    <section
      className={className ? `nb-box ${className}` : "nb-box"}
      aria-labelledby={id}
    >
      <header className="section-head">
        <h2 id={id} ref={heading} tabIndex={heading ? -1 : undefined}>
          {title}
        </h2>
        {meta}
      </header>
      {children}
    </section>
  );
}

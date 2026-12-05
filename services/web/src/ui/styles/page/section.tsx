import type { ReactNode } from "react";

export function Section({
  title,
  children,
  className,
  action,
}: {
  title?: string;
  children: ReactNode;
  className?: string;
  action?: ReactNode;
}) {
  return (
    <section className={`atlas-section${className ? ` ${className}` : ""}`}>
      {(title || action) && (
        <div className="atlas-section-head">
          {title && <h2>{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

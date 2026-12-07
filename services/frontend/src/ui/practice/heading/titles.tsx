import type { ReactNode } from "react";

export function SectionTitle({
  children,
  detail,
}: {
  children: ReactNode;
  detail?: ReactNode;
}) {
  return (
    <header className="section-head">
      <h2>{children}</h2>
      {detail && <p>{detail}</p>}
    </header>
  );
}

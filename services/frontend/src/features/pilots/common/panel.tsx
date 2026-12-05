import type { ReactNode } from "react";
import { useId } from "react";

import "@/ui/theme/learning";

export function Pilot({
  title,
  id,
  children,
}: {
  title: string;
  id?: string;
  children: ReactNode;
}) {
  const heading = useId();

  return (
    <section className="learningPilot" id={id} aria-labelledby={heading}>
      <h2 id={heading}>{title}</h2>
      {children}
    </section>
  );
}

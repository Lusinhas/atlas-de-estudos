import type { ReactNode } from "react";

export function RailFace({ children }: { children: ReactNode }) {
  return (
    <span className="railFace" aria-hidden="true" inert>
      {children}
    </span>
  );
}

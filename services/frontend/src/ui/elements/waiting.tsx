import type { ReactNode } from "react";
import { useAnimatedSize } from "~/ui/motion";

interface WaitingRowsProps {
  label: string;
  rows?: number;
}

export function WaitingRows({ label, rows = 3 }: WaitingRowsProps) {
  const keys = Array.from({ length: rows }, (_, index) => `linha-${index}`);

  return (
    <div className="waiting-rows" aria-busy="true">
      <p className="visually-hidden" role="status">
        {label}
      </p>
      {keys.map((key) => (
        <div className="waiting-row" key={key} aria-hidden="true">
          <span className="skeleton waiting-tile" />
          <span className="skeleton waiting-title" />
          <span className="skeleton waiting-line" />
        </div>
      ))}
    </div>
  );
}

interface SettleProps {
  state: unknown;
  children: ReactNode;
}

export function Settle({ state, children }: SettleProps) {
  const box = useAnimatedSize<HTMLDivElement>(state);

  return <div ref={box}>{children}</div>;
}

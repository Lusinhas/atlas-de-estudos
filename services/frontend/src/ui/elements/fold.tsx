import type { ReactNode } from "react";
import { useExit } from "~/ui/motion";

interface FoldProps {
  open: boolean;
  className?: string;
  children: ReactNode;
}

export function Fold({ open, className, children }: FoldProps) {
  const { ref, mounted, closing } = useExit<HTMLDivElement>(open);

  if (!mounted) {
    return null;
  }

  return (
    <div
      ref={ref}
      className={className ? `fold ${className}` : "fold"}
      data-closing={closing || undefined}
      inert={closing || undefined}
    >
      <div className="fold-body">{children}</div>
    </div>
  );
}

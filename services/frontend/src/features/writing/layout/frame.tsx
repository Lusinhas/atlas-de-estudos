import type { ReactNode } from "react";
import { Crumb } from "~/ui/common";

interface FrameProps {
  label: string;
  back?: string;
  children: ReactNode;
}

export function WritingFrame({ label, back, children }: FrameProps) {
  return (
    <div className="wrap page writing" data-area="writing">
      <Crumb label={label} href={back} />
      {children}
    </div>
  );
}

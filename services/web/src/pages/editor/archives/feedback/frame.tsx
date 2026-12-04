import { type ReactNode, useRef } from "react";
import { usePanelMotion } from "@/ui/motion";

interface RegionProps {
  className: string;
  phase?: string;
  visible?: boolean;
  children: ReactNode;
}

export function ImportFrame({ className, phase, visible, children }: RegionProps) {
  const frame = useRef<HTMLDivElement>(null);
  const surface = useRef<HTMLDivElement>(null);
  usePanelMotion(frame, surface, true, 275);

  return (
    <div className={className} ref={frame} data-phase={phase} data-visible={visible}>
      <div className="importFlow" ref={surface}>
        {children}
      </div>
    </div>
  );
}

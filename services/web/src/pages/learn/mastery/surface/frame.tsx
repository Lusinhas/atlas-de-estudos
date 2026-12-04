import { type ReactNode, useRef } from "react";
import { usePanelMotion } from "@/ui/motion";

export function MasteryFrame({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  usePanelMotion(frame, content, true, 300);

  return (
    <div className="masteryFrame" ref={frame}>
      <div ref={content} className={className}>
        {children}
      </div>
    </div>
  );
}

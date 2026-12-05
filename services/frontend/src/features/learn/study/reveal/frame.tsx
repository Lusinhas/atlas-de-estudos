import { type ReactNode, useRef } from "react";
import { usePanelMotion } from "@/ui/motion";

export function ExampleFrame({ children }: { children: ReactNode }) {
  const frame = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);

  usePanelMotion(frame, content, true, 320, undefined, "[data-folding]");

  return (
    <div className="exampleFrame" ref={frame}>
      <div ref={content}>{children}</div>
    </div>
  );
}

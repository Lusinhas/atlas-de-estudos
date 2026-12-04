import { useRef } from "react";

import { usePanelMotion } from "../motion";

export function OperationNotice({ message }: { message: string }) {
  const frame = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  usePanelMotion(frame, content, true, 190);

  return (
    <div className="operationNotice" ref={frame} role="status" aria-atomic="true">
      <div ref={content}>{message && <p key={message}>{message}</p>}</div>
    </div>
  );
}

import { useRef } from "react";

import { usePanelMotion } from "@/ui/motion";
import { ClientForm, type ClientFormProps } from "./form";

export function ResizingForm(props: Omit<ClientFormProps, "ref">) {
  const frame = useRef<HTMLDivElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const interactive = useRef(false);

  usePanelMotion(frame, form, true, 320, interactive);

  function activate() {
    interactive.current = true;
  }

  return (
    <div
      ref={frame}
      className="resizingForm"
      onChangeCapture={activate}
      onSubmitCapture={activate}
    >
      <ClientForm {...props} ref={form} />
    </div>
  );
}

import { useLayoutEffect, useRef } from "react";
import { Button } from "@/ui";

export function PauseImport({ busy, pause }: { busy: boolean; pause: () => void }) {
  const slot = useRef<HTMLSpanElement>(null);
  const heldFocus = useRef(false);

  useLayoutEffect(() => {
    if (busy || !heldFocus.current) {
      return;
    }

    heldFocus.current = false;
    const form = slot.current?.closest("form");
    const submit = form?.querySelector<HTMLElement>('button[type="submit"]:enabled');
    const picker = form?.querySelector<HTMLElement>('input[type="file"]:enabled');

    (submit ?? picker)?.focus({ preventScroll: true });
  }, [busy]);

  return (
    <span className="importPause" ref={slot} hidden={!busy} inert={!busy}>
      <Button
        variant="light"
        onClick={pause}
        onFocus={() => {
          heldFocus.current = true;
        }}
        onBlur={(event) => {
          heldFocus.current = !event.relatedTarget && Boolean(slot.current?.hidden);
        }}
      >
        Pausar após esta parte
      </Button>
    </span>
  );
}

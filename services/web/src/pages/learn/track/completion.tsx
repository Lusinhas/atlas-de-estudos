import { type MouseEvent, useLayoutEffect, useRef } from "react";
import { Button, Icon } from "@/ui";
import { measureWidth } from "@/ui/motion/label";

interface Props {
  done: boolean;
  busy: boolean;
  label: string;
  update: () => Promise<void>;
}

export function TrackCompletion({ done, busy, label, update }: Props) {
  const pending = useRef<{ done: boolean; animate: () => void } | undefined>(undefined);

  useLayoutEffect(() => {
    if (pending.current?.done === done) {
      pending.current.animate();
      pending.current = undefined;
    }
  }, [done]);

  function toggle(event: MouseEvent<HTMLButtonElement>) {
    if (busy) {
      return;
    }

    const button = event.currentTarget;
    const animate = measureWidth(button, "track-completion-width", 320, "ease-in-out");
    pending.current = animate ? { done: !done, animate } : undefined;
    void update();
  }

  return (
    <Button
      className="compact trackCompletion"
      aria-disabled={busy}
      aria-pressed={done}
      aria-label={`${done ? "Reabrir" : "Concluir"}: ${label}`}
      onClick={toggle}
    >
      <Icon name={done ? "history" : "check"} size={15} />
      {done ? "Concluída" : "Concluir"}
    </Button>
  );
}

import type { MouseEvent } from "react";
import { Button } from "@/ui";

interface Props {
  visible: boolean;
  label: string;
  move(): void;
}

export function PageAction({ visible, label, move }: Props) {
  function navigate(event: MouseEvent<HTMLButtonElement>) {
    const control = event.currentTarget;
    const keyboard = control.matches(":focus-visible");
    move();

    if (keyboard) {
      requestAnimationFrame(() => {
        if (control.disabled) {
          control
            .closest(".examPageActions")
            ?.querySelector<HTMLButtonElement>("button:not(:disabled)")
            ?.focus({ preventScroll: true });
        }
      });
    }
  }

  return (
    <span
      className="examPageAction"
      data-visible={visible || undefined}
      inert={!visible}
    >
      <span>
        <Button variant="light" onClick={navigate} disabled={!visible}>
          {label}
        </Button>
      </span>
    </span>
  );
}

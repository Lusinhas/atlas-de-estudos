import { type MouseEvent, useLayoutEffect, useRef } from "react";

import { Button, Icon } from "@/ui";
import { measureWidth } from "@/ui/motion/label";

type Props = {
  noun: string;
  completed: boolean;
  loading: boolean;
  busy: boolean;
  toggle(): Promise<boolean>;
};

type Resize = { completed: boolean; animate: () => void };

export function CompletionControl({ noun, completed, loading, busy, toggle }: Props) {
  const pending = useRef<Resize | undefined>(undefined);
  const saving = useRef(false);
  const mark = `Marcar ${noun.toLocaleLowerCase("pt-BR")} como concluída`;
  const done = `${noun} concluída`;

  useLayoutEffect(() => {
    if (pending.current?.completed === completed) {
      pending.current.animate();
      pending.current = undefined;
    }
  }, [completed]);

  async function activate(event: MouseEvent<HTMLButtonElement>) {
    if (saving.current || loading) {
      return;
    }

    saving.current = true;
    const button = event.currentTarget;
    button.dataset.motion = "";
    const animate = measureWidth(button, "completion-width", 320, "ease-in-out");
    pending.current = animate ? { completed: !completed, animate } : undefined;

    try {
      if (!(await toggle())) {
        pending.current = undefined;
      }
    } finally {
      saving.current = false;
    }
  }

  return (
    <Button
      className="lessonCompletion"
      aria-label={completed ? done : mark}
      aria-busy={busy}
      aria-disabled={busy || loading}
      aria-pressed={completed}
      disabled={loading}
      onClick={activate}
    >
      <span className="completionLabel" aria-hidden data-current={!completed}>
        {mark}
      </span>
      <span className="completionLabel" aria-hidden data-current={completed}>
        <Icon name="check" size={16} />
        {done}
      </span>
    </Button>
  );
}

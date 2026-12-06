import { useLayoutEffect, useRef, useState } from "react";
import type { Progress } from "~/features/reading/actions/progress";
import { Icon, Toast } from "~/ui/elements";

export function Completion({
  progress,
  strategy,
}: {
  progress: Progress;
  strategy: boolean;
}) {
  const control = useRef<HTMLButtonElement>(null);
  const resize = useRef<{ width: number; completed: boolean } | undefined>(undefined);
  const writing = useRef(false);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const [interacted, setInteracted] = useState(false);
  const { complete } = progress;
  const noun = strategy ? "estratégia" : "aula";
  const mark = `Marcar ${noun} como concluída`;
  const done = strategy ? "Estratégia concluída" : "Aula concluída";

  useLayoutEffect(() => {
    const button = control.current;
    const change = resize.current;
    resize.current = undefined;
    if (
      !button ||
      !change ||
      change.completed !== complete ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const from = change.width;
    const to = button.getBoundingClientRect().width;
    if (from !== to) {
      button.animate([{ width: `${from}px` }, { width: `${to}px` }], {
        id: "lesson-completion-width",
        duration: 320,
        easing: "ease-in-out",
        fill: "backwards",
      });
    }
  }, [complete]);

  async function activate() {
    const button = control.current;
    if (writing.current || !button || !progress.ready) {
      return;
    }

    writing.current = true;
    resize.current = {
      width: button.getBoundingClientRect().width,
      completed: !complete,
    };
    for (const animation of button.getAnimations()) {
      if (animation.id === "lesson-completion-width") animation.cancel();
    }

    setSaving(true);
    setFailed(false);
    setInteracted(true);
    try {
      await progress.toggle();
    } catch {
      resize.current = undefined;
      setFailed(true);
    } finally {
      writing.current = false;
      setSaving(false);
    }
  }

  return (
    <>
      <button
        ref={control}
        type="button"
        className="st-btn st-primary st-complete"
        aria-pressed={complete}
        aria-label={complete ? done : mark}
        aria-busy={saving}
        aria-disabled={!progress.ready || saving}
        disabled={!progress.ready}
        data-motion={interacted || undefined}
        onClick={activate}
      >
        <span aria-hidden="true" data-current={!complete}>
          {mark}
        </span>
        <span aria-hidden="true" data-current={complete}>
          <Icon name="check" size={16} />
          {done}
        </span>
      </button>
      {progress.unavailable && (
        <p role="status">Não foi possível consultar o progresso da leitura.</p>
      )}
      <Toast
        message={failed ? "Não foi possível salvar a leitura." : ""}
        tone="error"
        dismiss={() => setFailed(false)}
      />
    </>
  );
}

import { useRef, useState } from "react";
import type { Progress } from "~/features/reading/progress";
import { Icon, Toast } from "~/ui/elements";
import { useToggleWidth } from "~/ui/interaction";

interface Props {
  progress: Progress;
  label: string;
}

export const doneLabel = "Concluída";

export function Completion({ progress, label }: Props) {
  const toggle = useCompletion(progress);
  const { complete, ready } = progress;

  return (
    <>
      <button
        ref={toggle.control}
        type="button"
        className="button st-complete"
        aria-pressed={complete}
        aria-label={complete ? doneLabel : label}
        aria-busy={toggle.saving}
        aria-disabled={!ready || toggle.saving}
        disabled={!ready}
        data-motion={toggle.interacted || undefined}
        onClick={toggle.activate}
      >
        <Faces label={label} />
      </button>
      {progress.unavailable && (
        <p className="hint" role="status">
          Não foi possível consultar o progresso da leitura.
        </p>
      )}
      <Toast
        message={toggle.failed ? "Não foi possível salvar a leitura." : ""}
        tone="error"
        dismiss={toggle.dismiss}
      />
    </>
  );
}

function useCompletion(progress: Progress) {
  const { control, prepare, reset } = useToggleWidth(progress.complete);
  const writing = useRef(false);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const [interacted, setInteracted] = useState(false);

  async function activate() {
    if (writing.current || !progress.ready) {
      return;
    }

    writing.current = true;
    prepare();
    setSaving(true);
    setFailed(false);
    setInteracted(true);

    try {
      await progress.toggle();
    } catch {
      reset();
      setFailed(true);
    } finally {
      writing.current = false;
      setSaving(false);
    }
  }

  return {
    control,
    saving,
    failed,
    interacted,
    activate,
    dismiss: () => setFailed(false),
  };
}

function Faces({ label }: { label: string }) {
  return (
    <>
      <span className="st-complete-face" data-face="open" aria-hidden="true">
        <Icon name="check" size={16} />
        {label}
      </span>
      <span className="st-complete-face" data-face="done" aria-hidden="true">
        <span className="st-done-mark">
          <Icon name="correct" size={16} />
        </span>
        {doneLabel}
      </span>
    </>
  );
}

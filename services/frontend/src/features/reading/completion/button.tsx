import { useRef, useState } from "react";
import type { Progress } from "~/features/reading/actions/progress";
import { Icon, Toast } from "~/ui/elements";
import { useToggleWidth } from "~/ui/interaction";

interface Props {
  progress: Progress;
  strategy: boolean;
  quiet?: boolean;
}

export function Completion({ progress, strategy, quiet }: Props) {
  const { complete } = progress;
  const { control, prepare, reset } = useToggleWidth(complete);
  const writing = useRef(false);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const [interacted, setInteracted] = useState(false);
  const noun = strategy ? "estratégia" : "aula";
  const mark = `Marcar ${noun} como concluída`;
  const done = strategy ? "Estratégia concluída" : "Aula concluída";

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

  return (
    <>
      <button
        ref={control}
        type="button"
        className={quiet ? "button st-complete" : "button primary st-complete"}
        aria-pressed={complete}
        aria-label={complete ? done : mark}
        aria-busy={saving}
        aria-disabled={!progress.ready || saving}
        disabled={!progress.ready}
        data-motion={interacted || undefined}
        onClick={activate}
      >
        <span aria-hidden="true" data-current={!complete}>
          <Icon name="correct" size={16} />
          {mark}
        </span>
        <span aria-hidden="true" data-current={complete}>
          <Icon name="success" size={16} />
          {done}
        </span>
      </button>
      {progress.unavailable && (
        <p className="hint" role="status">
          Não foi possível consultar o progresso da leitura.
        </p>
      )}
      <Toast
        message={failed ? "Não foi possível salvar a leitura." : ""}
        tone="error"
        dismiss={() => setFailed(false)}
      />
    </>
  );
}

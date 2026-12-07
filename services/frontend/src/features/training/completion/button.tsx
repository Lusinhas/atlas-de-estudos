import { useRef, useState } from "react";
import { AtlasIcon } from "~/ui/elements";
import { useToggleWidth } from "~/ui/interaction";

interface Props {
  complete: boolean;
  description: string;
  toggle: () => Promise<boolean>;
}

export function ActivityCompletion({ complete, description, toggle }: Props) {
  const { control, prepare, reset } = useToggleWidth(complete);
  const writing = useRef(false);
  const [saving, setSaving] = useState(false);
  const [interacted, setInteracted] = useState(false);

  async function activate() {
    if (writing.current) {
      return;
    }

    writing.current = true;
    prepare();
    setSaving(true);
    setInteracted(true);
    try {
      if (!(await toggle())) {
        reset();
      }
    } finally {
      writing.current = false;
      setSaving(false);
    }
  }

  return (
    <button
      ref={control}
      type="button"
      className="button small st-toggle"
      aria-pressed={complete}
      aria-busy={saving}
      aria-disabled={saving}
      data-motion={interacted || undefined}
      aria-label={`${complete ? "Reabrir" : "Concluir"}: ${description}`}
      onClick={activate}
    >
      <span className="st-check" aria-hidden="true">
        <AtlasIcon name="correct" size={16} />
      </span>
      {complete ? "Concluída" : "Concluir"}
    </button>
  );
}

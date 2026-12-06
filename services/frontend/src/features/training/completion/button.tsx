import { useRef, useState } from "react";
import { Icon } from "~/ui/elements";
import { useToggleWidth } from "~/ui/interaction";

interface Props {
  complete: boolean;
  primary: boolean;
  description: string;
  toggle: () => Promise<boolean>;
}

export function ActivityCompletion({ complete, primary, description, toggle }: Props) {
  const { control, prepare, reset } = useToggleWidth(complete);
  const writing = useRef(false);
  const [saving, setSaving] = useState(false);

  async function activate() {
    if (writing.current) {
      return;
    }

    writing.current = true;
    prepare();
    setSaving(true);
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
      className={
        primary ? "st-btn st-primary st-training-toggle" : "st-btn st-training-toggle"
      }
      aria-pressed={complete}
      aria-busy={saving}
      aria-disabled={saving}
      aria-label={`${complete ? "Reabrir" : "Concluir"}: ${description}`}
      onClick={activate}
    >
      <Icon name="check" size={15} />
      {complete ? "Concluída" : "Concluir"}
    </button>
  );
}

import { useRef, useState } from "react";
import { Icon } from "~/ui/elements";

interface Props {
  complete: boolean;
  description: string;
  toggle: () => Promise<boolean>;
}

export function ActivityCompletion({ complete, description, toggle }: Props) {
  const writing = useRef(false);
  const [saving, setSaving] = useState(false);
  const [interacted, setInteracted] = useState(false);

  async function activate() {
    if (writing.current) {
      return;
    }

    writing.current = true;
    setSaving(true);
    setInteracted(true);

    try {
      await toggle();
    } finally {
      writing.current = false;
      setSaving(false);
    }
  }

  return (
    <label className="st-check" data-motion={interacted || undefined}>
      <input
        type="checkbox"
        checked={complete}
        aria-label={`Concluir: ${description}`}
        aria-busy={saving || undefined}
        onChange={() => void activate()}
      />
      <span className="st-check-mark" aria-hidden="true">
        <Icon name="correct" size={16} />
      </span>
    </label>
  );
}

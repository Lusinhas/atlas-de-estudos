import { useEffect, useRef, useState } from "react";
import { Icon } from "~/ui/elements";

interface Props {
  complete: boolean;
  description: string;
  toggle: () => Promise<boolean>;
}

export function ActivityCompletion({ complete, description, toggle }: Props) {
  const writing = useRef(false);
  const [wanted, setWanted] = useState<boolean>();
  const [interacted, setInteracted] = useState(false);

  useEffect(() => {
    if (wanted === complete) {
      setWanted(undefined);
    }
  }, [wanted, complete]);

  async function activate() {
    if (writing.current) {
      return;
    }

    writing.current = true;
    setWanted(!complete);
    setInteracted(true);

    try {
      if (!(await toggle())) {
        setWanted(undefined);
      }
    } finally {
      writing.current = false;
    }
  }

  return (
    <label className="st-check" data-motion={interacted || undefined}>
      <input
        type="checkbox"
        checked={wanted ?? complete}
        aria-label={`Concluir: ${description}`}
        aria-busy={wanted !== undefined || undefined}
        onChange={() => void activate()}
      />
      <span className="st-check-mark" aria-hidden="true">
        <Icon name="correct" size={16} />
      </span>
    </label>
  );
}

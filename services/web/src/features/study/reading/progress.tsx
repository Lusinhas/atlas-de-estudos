import { useState } from "react";
import { Button } from "../../../ui/styles";
import { useSaved } from "../data";

export function Progress({
  id,
  title,
  href,
}: {
  id: string;
  title: string;
  href: string;
}) {
  const progress = useSaved("progress", id);
  const done = progress.value.completed === true;
  const [busy, setBusy] = useState(false);

  async function toggle() {
    setBusy(true);
    await progress.save({
      title,
      href,
      completed: !done,
      completedAt: !done ? new Date().toISOString() : undefined,
    });
    setBusy(false);
  }

  return (
    <div className="study-adjacent">
      <Button
        variant={done ? "secondary" : "primary"}
        onClick={toggle}
        disabled={busy || !progress.ready}
        aria-pressed={done}
      >
        {done ? "Desmarcar conclusão" : "Marcar aula como concluída"}
      </Button>
      {progress.error ? <p role="alert">{progress.error}</p> : null}
    </div>
  );
}

import { useEffect, useState } from "react";
import { BusyLabel, Button } from "@/ui";
import type { VolumeTask } from "../progress";

type DownloadProps = {
  task: VolumeTask;
  filename: string;
  title: string;
  confirmation: string;
  create: (signal: AbortSignal) => Promise<Blob>;
  confirm: () => void;
};

export function PreparedDownload({
  task,
  filename,
  title,
  confirmation,
  create,
  confirm,
}: DownloadProps) {
  const [url, setUrl] = useState("");
  const [offered, setOffered] = useState(false);

  useEffect(
    () => () => {
      if (url) {
        URL.revokeObjectURL(url);
      }
    },
    [url],
  );

  async function prepare(signal: AbortSignal) {
    const blob = await create(signal);
    signal.throwIfAborted();
    setUrl(URL.createObjectURL(blob));
    task.setMessage("Arquivo pronto para baixar.");
  }

  if (!url || task.stale) {
    return (
      <Button disabled={task.busy || task.stale} onClick={() => void task.run(prepare)}>
        <BusyLabel busy={task.busy} working="Preparando…" idle={`Preparar ${title}`} />
      </Button>
    );
  }

  return (
    <div className="actions">
      <a
        href={url}
        download={filename}
        className="button primary"
        onClick={() => setOffered(true)}
      >
        Baixar {title}
      </a>
      {offered && (
        <Button variant="light" disabled={task.busy} onClick={confirm}>
          {confirmation}
        </Button>
      )}
    </div>
  );
}

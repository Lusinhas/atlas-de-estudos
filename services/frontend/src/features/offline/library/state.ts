import { useState } from "react";
import { useLoad, useTask } from "~/features/notebook/shared";
import type { Choice, Packet } from "~/features/offline";
import { downloads, media, prepareReader, savePacket } from "~/features/offline";
import { useCached } from "~/features/offline/download/cache";

export function size(bytes: number) {
  const [quantity, unit]: [number, string] =
    bytes < 1048576 ? [bytes / 1024, "KiB"] : [bytes / 1048576, "MiB"];

  return `${quantity.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} ${unit}`;
}

export function useDownloads(choices: Choice[]) {
  const [id, setId] = useState(choices[0]?.id ?? "");
  const [preview, setPreview] = useState<Packet>();
  const [pending, setPending] = useState("");
  const saved = useLoad<Awaited<ReturnType<typeof downloads>> | null>(downloads, null);
  const task = useTask();
  const cached = useCached(saved.value ?? []);
  const consult = async () => {
    const response = await fetch(`/api/offline/${encodeURIComponent(id)}`);

    if (!response.ok) {
      throw new Error("Não foi possível consultar o conjunto.");
    }

    const packet: Packet = await response.json();

    if (packet.lesson?.lesson?.id !== id || packet.questions?.length !== 5) {
      throw new Error("Este conjunto está incompleto.");
    }

    setPreview(packet);
  };
  const confirm = async () => {
    if (preview) {
      await prepareReader(id);
      await savePacket(preview);
      await saved.refresh();
      setPreview(undefined);
    }
  };

  async function download() {
    setPending(preview ? "Baixando…" : "Calculando…");
    await task.run(preview ? confirm : consult, preview ? "Conjunto baixado." : "");
    setPending("");
  }

  const assets = preview ? media(preview) : [];
  const bytes = preview
    ? assets.reduce((total, item) => total + (item.bytes || 0), 0) +
      new Blob([JSON.stringify(preview)]).size
    : 0;

  return {
    cached,
    id,
    setId,
    preview,
    setPreview,
    saved,
    task,
    download,
    pending,
    assets,
    bytes,
  };
}

export type Downloads = ReturnType<typeof useDownloads>;

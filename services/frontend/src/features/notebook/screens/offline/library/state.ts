import { useState } from "react";
import type { Packet } from "~/features/notebook/offline";
import {
  downloads,
  media,
  prepareReader,
  savePacket,
} from "~/features/notebook/offline";
import { useCached } from "~/features/notebook/offline/reader/cache";
import { useLoad, useTask } from "~/features/notebook/screens/shared";

import type { Choice } from "./catalog";

export function size(bytes: number) {
  return `${(bytes / 1048576).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} MiB`;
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
  };
}

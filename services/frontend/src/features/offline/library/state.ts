import { useEffect, useState } from "react";
import { useLoad, useTask } from "~/features/notebook/shared";
import type { Choice, Packet } from "~/features/offline";
import { downloads, media, prepareReader, savePacket } from "~/features/offline";
import { useCached } from "~/features/offline/download/cache";

export function size(bytes: number) {
  const [quantity, unit]: [number, string] =
    bytes < 1048576 ? [bytes / 1024, "KiB"] : [bytes / 1048576, "MiB"];

  return `${quantity.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} ${unit}`;
}

export function useDownloads(choices: Choice[], lesson?: string | null) {
  const preselected = choices.some((item) => item.id === lesson) ? lesson : "";
  const [id, setId] = useState(preselected || choices[0]?.id || "");
  const [saving, setSaving] = useState(false);
  const saved = useLoad<Awaited<ReturnType<typeof downloads>> | null>(downloads, null);
  const task = useTask();
  const cached = useCached(saved.value ?? []);
  const preview = usePreview(id);

  async function download() {
    const packet = preview.packet;

    if (!packet || saving) {
      return;
    }

    setSaving(true);
    await task.run(async () => {
      await prepareReader(id);
      await savePacket(packet);
      await saved.refresh();
    }, "Conjunto baixado.");
    setSaving(false);
  }

  return { cached, id, setId, preview, saved, task, download, saving };
}

function usePreview(id: string) {
  const [packet, setPacket] = useState<Packet>();
  const [error, setError] = useState("");

  useEffect(() => {
    const control = new AbortController();

    setPacket(undefined);
    setError("");

    if (id) {
      consult(id, control.signal)
        .then(setPacket)
        .catch((cause) => control.signal.aborted || setError(cause.message));
    }

    return () => control.abort();
  }, [id]);

  const assets = packet ? media(packet) : [];
  const bytes = packet
    ? assets.reduce((total, item) => total + (item.bytes || 0), 0) +
      new Blob([JSON.stringify(packet)]).size
    : 0;

  return { packet, error, assets, bytes };
}

async function consult(id: string, signal: AbortSignal): Promise<Packet> {
  const response = await fetch(`/api/offline/${encodeURIComponent(id)}`, { signal });

  if (!response.ok) {
    throw new Error("Não foi possível consultar o conjunto.");
  }

  const packet: Packet = await response.json();

  if (packet.lesson?.lesson?.id !== id || packet.questions?.length !== 5) {
    throw new Error("Este conjunto está incompleto.");
  }

  return packet;
}

export type Downloads = ReturnType<typeof useDownloads>;

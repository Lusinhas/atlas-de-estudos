import { type Asset, mediaPath, type Packet, packet, type SavedAsset } from "../packet";
import { writePacket } from "../storage";
import { install } from "./install";

export async function prepare(id: string, signal: AbortSignal) {
  const response = await fetch(
    `/api/offline/${encodeURIComponent(id)}`,
    options(signal),
  );

  if (!response.ok) {
    throw new Error("A aula selecionada deixou de estar disponível para download.");
  }

  return packet(id, await response.json());
}

export async function download(value: Packet, signal: AbortSignal) {
  await install();
  const media: SavedAsset[] = [];

  for (let offset = 0; offset < value.assets.length; offset += 4) {
    const part = value.assets.slice(offset, offset + 4);
    const saved = await Promise.all(
      part.map((asset) => getAsset(value.id, asset, signal)),
    );
    media.push(...saved);
  }

  signal.throwIfAborted();
  await writePacket({ ...value, savedAt: new Date().toISOString() }, media);
}

async function getAsset(lesson: string, asset: Asset, signal: AbortSignal) {
  const url = mediaPath(asset.url);
  if (!url) {
    throw new Error("Uma mídia do conjunto possui endereço inválido.");
  }

  const response = await fetch(url, options(signal));
  if (!response.ok || response.status !== 200) {
    throw new Error("Não foi possível baixar todos os arquivos da aula.");
  }

  const body = await response.blob();
  if (!body.size || (asset.bytes && body.size !== asset.bytes)) {
    throw new Error("Um arquivo baixado está incompleto. Tente novamente.");
  }

  return { lesson, url, body };
}

function options(signal: AbortSignal): RequestInit {
  const timeout = AbortSignal.timeout(30_000);

  return {
    cache: "no-store",
    credentials: "omit",
    redirect: "error",
    signal: AbortSignal.any([signal, timeout]),
  };
}

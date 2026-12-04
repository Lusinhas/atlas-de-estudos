import { type ArchivePart, downloadPart } from "@atlas/authoring";
import type { VolumeProgress } from "../progress";
import { archiveBody } from "./body";

type PickDirectory = (options: {
  mode: "readwrite";
  id: string;
}) => Promise<FileSystemDirectoryHandle>;

export function directoryPicker() {
  if (typeof window === "undefined") {
    return undefined;
  }

  const browser = window as Window & { showDirectoryPicker?: PickDirectory };

  return browser.showDirectoryPicker?.bind(browser);
}

export async function volumeFolder(
  parent: FileSystemDirectoryHandle,
  revision: string,
) {
  const encoded = new TextEncoder().encode(revision);
  const bytes = new Uint8Array(await crypto.subtle.digest("SHA-256", encoded));
  const suffix = Array.from(bytes.subarray(0, 12), (value) =>
    value.toString(16).padStart(2, "0"),
  ).join("");

  return parent.getDirectoryHandle(`Atlas-${suffix}`, { create: true });
}

export async function saveVolume(
  directory: FileSystemDirectoryHandle,
  part: ArchivePart,
  progress: VolumeProgress,
  signal: AbortSignal,
) {
  const previous = await existing(directory, part.filename);

  if (previous && (await progress.matches(part.number, previous))) {
    return;
  }

  if (previous?.size) {
    throw new Error(
      `Já existe outro arquivo chamado ${part.filename} na pasta. Selecione outra pasta para continuar.`,
    );
  }

  const response = await downloadPart(part, { signal });
  signal.throwIfAborted();

  const body = archiveBody(response, part.bytes);
  const handle = await directory.getFileHandle(part.filename, { create: true });
  const writable = await handle.createWritable();
  await body.pipeTo(writable, { signal });
  const file = await handle.getFile();

  if (!file.size) {
    throw new Error(`A parte ${part.number} está vazia. Tente novamente.`);
  }

  await progress.saved(part.number, file);
}

async function existing(directory: FileSystemDirectoryHandle, name: string) {
  try {
    const handle = await directory.getFileHandle(name);

    return await handle.getFile();
  } catch (error) {
    if (error instanceof Error && error.name === "NotFoundError") {
      return undefined;
    }

    throw error;
  }
}

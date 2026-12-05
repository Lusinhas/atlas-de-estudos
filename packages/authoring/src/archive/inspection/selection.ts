import { partName } from "../format";
import { orderedArchiveFiles } from "../parts";
import { volumeMetadata } from "./manifest";
import { archivePrefix } from "./prefix";

type Volume = NonNullable<ReturnType<typeof volumeMetadata>>;
const inspected = new WeakMap<File, Volume | null>();

export async function inspectArchiveSelection(
  files: Iterable<File>,
  { signal }: { signal?: AbortSignal } = {},
) {
  signal?.throwIfAborted();
  const selection = orderedArchiveFiles(files);
  let revision: string | undefined;

  for (const file of selection) {
    const numbered =
      selection.length > 1 || /^atlas-\d{5,}-[a-z_]+\.tar\.gz$/.test(file.name);
    const volume = await inspectFile(file, numbered, signal);
    signal?.throwIfAborted();

    if (volume) {
      if (file.name !== partName(volume.number, volume.section)) {
        throw new TypeError(
          "O nome da parte difere do número ou da seção no manifesto.",
        );
      }

      if (revision !== undefined && revision !== volume.revision) {
        throw new TypeError("Selecione partes de uma única revisão do acervo.");
      }

      revision = volume.revision;
    }
  }

  return selection;
}

async function inspectFile(file: File, numbered: boolean, signal?: AbortSignal) {
  signal?.throwIfAborted();
  const known = inspected.get(file);

  if (known !== undefined) {
    requireVolume(known, numbered);

    return known;
  }

  const prefix = await archivePrefix(file, signal);
  const volume = (prefix && volumeMetadata(prefix, numbered)) ?? null;

  signal?.throwIfAborted();
  requireVolume(volume, numbered);
  inspected.set(file, volume);

  return volume;
}

function requireVolume(volume: Volume | null, numbered: boolean) {
  if (!volume && numbered) {
    throw new TypeError("A parte numerada precisa de um manifesto de volume inicial.");
  }
}

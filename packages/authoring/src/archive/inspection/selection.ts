import { partName } from "../format";
import { orderedArchiveFiles } from "../parts";
import { volumeMetadata } from "./manifest";
import { archivePrefix } from "./prefix";

type Volume = NonNullable<ReturnType<typeof volumeMetadata>>;
const inspected = new WeakMap<File, Volume>();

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

  if (known) {
    return known;
  }

  const prefix = await archivePrefix(file, signal);
  const volume = prefix && volumeMetadata(prefix, numbered);

  signal?.throwIfAborted();

  if (volume) {
    inspected.set(file, volume);
  } else if (numbered) {
    throw new TypeError("A parte numerada precisa de um manifesto de volume inicial.");
  }

  return volume;
}

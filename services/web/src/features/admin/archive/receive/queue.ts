import { assertStandalone, revision, type Volume } from "./manifest";

const maximum = 32 * 1024 * 1024;
const numbered = /^atlas-(\d{5,})-([a-z_]+)\.tar\.gz$/;

export async function importQueue(files: readonly File[]) {
  if (files.length === 1 && !numbered.test(files[0].name)) {
    const archive = files[0];
    if (
      !/\.(?:tar\.gz|tgz)$/i.test(archive.name) ||
      archive.size <= 0 ||
      archive.size > maximum
    ) {
      throw new Error("Selecione um pacote TAR.GZ de até 32 MiB.");
    }

    await assertStandalone(archive);

    return [archive];
  }

  const parts = files.map(parseFilename);
  const revisions = new Set<string>();
  for (const part of parts) {
    revisions.add(await revision(part));
  }

  if (
    !parts.length ||
    new Set(parts.map((part) => part.number)).size !== parts.length ||
    revisions.size !== 1
  ) {
    throw new Error("Selecione partes numeradas distintas de uma única revisão.");
  }

  return parts
    .sort((left, right) => left.number - right.number)
    .map((part) => part.file);
}

function parseFilename(file: File): Volume {
  const match = numbered.exec(file.name);
  const number = Number(match?.[1]);

  if (
    !match ||
    !Number.isSafeInteger(number) ||
    number < 1 ||
    match[1] !== String(number).padStart(5, "0") ||
    file.size <= 0 ||
    file.size > maximum
  ) {
    throw new Error("Selecione volumes numerados de até 32 MiB cada.");
  }

  return { file, number, section: match[2] };
}

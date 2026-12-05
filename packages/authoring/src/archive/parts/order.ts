import { validateArchiveFile } from "../files";
import { isSection, partName } from "../format";

export function orderedArchiveFiles(files: Iterable<File>) {
  const selection = Array.from(files);

  if (!selection.length) {
    throw new TypeError("Selecione arquivos do acervo com conteúdo.");
  }

  selection.forEach(validateArchiveFile);

  if (selection.length === 1) {
    return selection;
  }

  const numbered = selection.map((file) => ({
    file,
    number: fileNumber(file.name),
  }));
  const unique = new Set(numbered.map((item) => item.number));

  if (unique.size !== numbered.length) {
    throw new TypeError("A seleção contém números de parte repetidos.");
  }

  return numbered.sort((a, b) => a.number - b.number).map((item) => item.file);
}

function fileNumber(name: string) {
  const match = /^atlas-(\d+)-(.+)\.tar\.gz$/.exec(name);
  const number = Number(match?.[1]);
  const section = match?.[2];

  if (
    !Number.isSafeInteger(number) ||
    number < 1 ||
    !isSection(section) ||
    name !== partName(number, section)
  ) {
    throw new TypeError("Selecione partes numeradas ou importe um pacote por vez.");
  }

  return number;
}

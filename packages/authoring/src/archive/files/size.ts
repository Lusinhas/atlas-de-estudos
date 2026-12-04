import { archiveByteLimit, integer } from "../format";

export function validateArchiveFile(file: File) {
  if (!integer(file?.size, 1) || typeof file.name !== "string") {
    throw new TypeError("Selecione arquivos do acervo com conteúdo.");
  }

  if (file.size > archiveByteLimit) {
    throw new RangeError("Cada arquivo do acervo precisa ter no máximo 32 MiB.");
  }
}

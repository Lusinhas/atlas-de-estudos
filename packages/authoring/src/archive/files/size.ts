import { integer } from "../format";

const uploadLimit = 24 * 1024 * 1024;

export function validateArchiveFile(file: File) {
  if (!integer(file?.size, 1) || typeof file.name !== "string") {
    throw new TypeError("Selecione arquivos do acervo com conteúdo.");
  }

  if (file.size >= uploadLimit) {
    throw new RangeError(
      "Cada envio aceita 24 MiB, incluindo o arquivo e os campos do formulário.",
    );
  }
}

import { useState } from "react";
import { request } from "~/features/editor/session";
import type { Preview } from "./choice";

export interface ImageProblem {
  field: "alt" | "file";
  message: string;
}

const formats = new Set(["image/png", "image/jpeg", "image/webp"]);
const limit = 8 * 1024 * 1024;
const refused = "O ícone precisa ser uma imagem PNG, JPEG ou WebP com até 8 MiB.";

export function checkImage(alt: string, file?: File): ImageProblem | undefined {
  if (!alt.trim()) {
    return {
      field: "alt",
      message: "Descreva a imagem no texto alternativo antes de enviar.",
    };
  }

  if (!file) {
    return { field: "file", message: "Escolha o arquivo da imagem." };
  }

  if (!formats.has(file.type) || file.size > limit) {
    return { field: "file", message: refused };
  }

  return undefined;
}

export function useUpload(token: string, accept: (preview: Preview) => void) {
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<ImageProblem>();

  async function send(alt: string, file?: File) {
    const issue = checkImage(alt, file);

    if (issue || !file) {
      setProblem(issue);

      return issue;
    }

    setBusy(true);
    setProblem(undefined);

    try {
      accept(await sendImage(token, file, alt));

      return undefined;
    } catch (error) {
      const failure: ImageProblem = {
        field: "file",
        message: (error as Error).message,
      };
      setProblem(failure);

      return failure;
    } finally {
      setBusy(false);
    }
  }

  return { busy, problem, send };
}

export async function sendImage(token: string, file: File, alt: string) {
  const body = new FormData();

  body.set("file", file);
  body.set("alt", alt.trim());

  try {
    const { id, item } = await request("assets", "POST", token, body);

    return { id: String(id), url: String(item.url), alt: String(item.alt) } as Preview;
  } catch (error) {
    throw imageError(error);
  }
}

function imageError(error: unknown) {
  const status = (error as { status?: number })?.status;

  return status === 400 || status === 413 ? new Error(refused) : error;
}

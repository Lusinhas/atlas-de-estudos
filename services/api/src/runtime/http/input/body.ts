import { isRow } from "../../data/projection";
import { Failure, invalid } from "../output";
import { bytes } from "./stream";

export async function body(request: Request, limit = 2_000_000) {
  const content = await read(request, limit);

  try {
    const json = new TextDecoder("utf-8", { fatal: true }).decode(content);
    const value: unknown = JSON.parse(json);

    if (isRow(value)) {
      return value;
    }
  } catch {
    return invalid("JSON inválido.");
  }

  return invalid();
}

export async function form(request: Request, limit: number) {
  const content = await read(request, limit);

  try {
    return await new Response(content, { headers: request.headers }).formData();
  } catch {
    return invalid("Formulário inválido.");
  }
}

function read(request: Request, limit: number) {
  if (!request.body) {
    return invalid();
  }

  if (Number(request.headers.get("Content-Length")) > limit) {
    throw new Failure(413, "TOO_LARGE", "Arquivo muito grande.");
  }

  return bytes(request.body, limit);
}

import { send } from "#runtime";

export async function apiFetch(
  path: string,
  options: RequestInit = {},
): Promise<Response> {
  if (
    typeof path !== "string" ||
    !path.startsWith("/") ||
    path.startsWith("//") ||
    path.includes("\\") ||
    /[\t\r\n]/.test(path)
  ) {
    throw new TypeError("Informe um caminho local iniciado por /.");
  }

  options.signal?.throwIfAborted();

  return send(path, options);
}

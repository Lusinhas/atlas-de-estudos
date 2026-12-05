const root = "/caderno/sem-rede";
const reader = root + "/leitor";
export const readerFile = reader + ".html";

export function readerPage(path: string) {
  return path === reader || path === readerFile;
}

export function navigation(path: string) {
  return (
    path === "/caderno" ||
    path === "/caderno/" ||
    path === root ||
    path === root + "/" ||
    readerPage(path)
  );
}

export function shellFile(files: readonly string[], path: string) {
  return files.includes(path);
}

export function imageRequest(path: string): [string, string] | undefined {
  const prefix = root + "/figura/";

  if (!path.startsWith(prefix)) {
    return;
  }

  const parts = path.slice(prefix.length).split("/");

  if (parts.length === 2 && parts[0] && parts[1]) {
    return [parts[0], parts[1]];
  }
}

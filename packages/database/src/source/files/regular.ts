import { closeSync, constants, fstatSync, openSync, realpathSync } from "node:fs";
import { isAbsolute, relative, resolve, sep } from "node:path";

export function assetPath(root: string, name: string): string {
  const base = realpathSync(root);
  const file = realpathSync(resolve(base, name));
  const path = relative(base, file);

  if (!path || path === ".." || path.startsWith(`..${sep}`) || isAbsolute(path)) {
    throw new Error("Arquivo fora do pacote de conteúdo.");
  }

  return file;
}

export function openFile(path: string) {
  const mode = constants.O_RDONLY | constants.O_NONBLOCK | constants.O_NOFOLLOW;
  const file = openSync(path, mode);

  try {
    const stat = fstatSync(file);

    if (!stat.isFile()) {
      throw new Error(`Arquivo regular esperado em ${path}`);
    }

    return { file, size: stat.size };
  } catch (error) {
    closeSync(file);
    throw error;
  }
}

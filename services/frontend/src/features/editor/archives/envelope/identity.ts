import type { ZipEntry } from "./directory";

const volumes = new WeakMap<File, number>();
const digests = new WeakMap<File, Uint8Array>();

export function identify(file: File, entry: ZipEntry) {
  volumes.set(file, entry.checksum);

  return file;
}

export async function sameSelection(
  previous: File[],
  next: File[],
  confirmed: number,
  signal: AbortSignal,
) {
  if (
    previous.length !== next.length ||
    !previous.every((f, i) => matches(f, next[i]))
  ) {
    return false;
  }

  for (let index = 0; index < confirmed; index++) {
    const left = previous[index];
    const right = next[index];

    if (left && right && left !== right) {
      try {
        const saved = await digest(left, signal);
        const actual = await digest(right, signal);

        if (!saved.every((byte, i) => byte === actual[i])) {
          return false;
        }
      } catch {
        signal.throwIfAborted();

        return false;
      }
    }
  }

  return true;
}

function matches(left: File, right?: File) {
  const checksum = volumes.get(left);

  return (
    left === right ||
    (right !== undefined &&
      checksum !== undefined &&
      left.name === right.name &&
      left.size === right.size &&
      checksum === volumes.get(right))
  );
}

async function digest(file: File, signal: AbortSignal) {
  signal.throwIfAborted();
  const previous = digests.get(file);

  if (previous) {
    return previous;
  }

  const bytes = await file.arrayBuffer();
  signal.throwIfAborted();
  const value = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
  signal.throwIfAborted();
  digests.set(file, value);

  return value;
}

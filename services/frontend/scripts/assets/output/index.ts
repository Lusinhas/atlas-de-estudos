import { join } from "node:path";
import { webp } from "./image";

export { favicon } from "./brand";
export { copyMath } from "./math";
export { copySwagger } from "./swagger";

export async function emit(path: string, bytes: Uint8Array) {
  const contents = path.endsWith(".webp")
    ? await webp(bytes, path.startsWith("art/tracks/"))
    : bytes;

  await Bun.write(join("dist", path), contents);
}

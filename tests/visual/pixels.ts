import { PNG } from "pngjs";

export async function difference(left: string, right: string, target: string) {
  const [first, second] = await Promise.all(
    [left, right].map(async (name) =>
      PNG.sync.read(Buffer.from(await Bun.file(name).arrayBuffer())),
    ),
  );
  const { width, height } = first;

  if (second.width !== width || second.height !== height) {
    throw new Error("As capturas têm dimensões diferentes.");
  }

  const map = new PNG({ width, height });
  let changed = 0;
  let visible = 0;

  for (let i = 0; i < width * height * 4; i += 4) {
    const delta = Math.max(
      Math.abs(first.data[i] - second.data[i]),
      Math.abs(first.data[i + 1] - second.data[i + 1]),
      Math.abs(first.data[i + 2] - second.data[i + 2]),
    );

    if (delta > 0) {
      changed++;
    }

    if (delta > 16) {
      visible++;
    }

    map.data[i] = delta ? 210 : 246;
    map.data[i + 1] = delta ? 50 : 246;
    map.data[i + 2] = delta ? 75 : 246;
    map.data[i + 3] = 255;
  }

  if (changed) {
    await Bun.write(target, PNG.sync.write(map));
  }

  return { pixels: width * height, changed, visible };
}

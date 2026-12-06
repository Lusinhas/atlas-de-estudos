import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { Locator, Page } from "@playwright/test";
import { documentSnapshot } from "./document";

type Snapshot = Awaited<ReturnType<typeof documentSnapshot>>;

export async function save(
  page: Page,
  directory: string,
  stage: string,
  state: { status: number; trace?: unknown; target?: Locator },
) {
  await mkdir(directory, { recursive: true });
  const base = join(directory, stage);
  const screenshot = await page.screenshot({
    fullPage: true,
    animations: "disabled",
    caret: "hide",
    scale: "css",
    path: `${base}.png`,
  });
  const snapshot = await documentSnapshot(page);
  const detail = await state.target?.screenshot({
    animations: "disabled",
    caret: "hide",
    scale: "css",
    path: `${base}-detalhe.png`,
  });
  const { pathname, search } = new URL(page.url());

  await writeJson(`${base}.json`, {
    url: pathname + search,
    status: state.status,
    trace: state.trace,
    ...snapshot,
  });

  return {
    status: state.status,
    viewport: snapshot.viewportWidth,
    overflow: snapshot.pageWidth - snapshot.viewportWidth,
    missingImages: snapshot.missingImages,
    links: snapshot.links,
    url: pathname + search,
    sha: digest(screenshot),
    detail: detail && digest(detail),
    document: digest(JSON.stringify(withoutStyle(snapshot))),
    styling: digest(
      JSON.stringify(
        snapshot.nodes.map(({ box, style, pseudo }) => [box, style, pseudo]),
      ),
    ),
    motion: digest(JSON.stringify(Object(state.trace).effects ?? [])),
    base,
  };
}

function withoutStyle(snapshot: Snapshot) {
  return {
    title: snapshot.title,
    focus: snapshot.focus,
    accessibility: snapshot.accessibility,
    nodes: snapshot.nodes.map(({ tag, parent, attributes, text, checked }) => ({
      tag,
      parent,
      attributes,
      text,
      checked,
    })),
  };
}

function digest(value: Buffer | string) {
  return createHash("sha256").update(value).digest("hex");
}

export async function writeJson(path: string, value: unknown) {
  await writeFile(path, `${JSON.stringify(value, null, 2)}\n`);
}

export async function pixels(
  page: Page,
  reference: string,
  current: string,
  target: string,
) {
  const source = async (path: string) =>
    `data:image/png;base64,${(await readFile(path)).toString("base64")}`;
  const inputs = await Promise.all([source(reference), source(current)]);
  const { overlay, changed, total } = await page.evaluate(async (inputs) => {
    const images = await Promise.all(
      inputs.map(async (src) => {
        const image = new Image();
        image.src = src;
        await image.decode();
        return image;
      }),
    );
    const width = Math.max(...images.map((image) => image.width));
    const height = Math.max(...images.map((image) => image.height));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const paint = canvas.getContext("2d", { willReadFrequently: true });

    if (!paint) {
      throw new Error("O Chromium não conseguiu criar o mapa de diferenças.");
    }

    const [old, current] = images.map((image) => {
      paint.clearRect(0, 0, width, height);
      paint.drawImage(image, 0, 0);
      return paint.getImageData(0, 0, width, height).data;
    });
    const result = paint.createImageData(width, height);
    let changed = 0;

    for (let i = 0; i < result.data.length; i += 4) {
      const different =
        old[i] !== current[i] ||
        old[i + 1] !== current[i + 1] ||
        old[i + 2] !== current[i + 2] ||
        old[i + 3] !== current[i + 3];
      changed += Number(different);
      result.data[i] = different ? 223 : 236;
      result.data[i + 1] = different ? 22 : 236;
      result.data[i + 2] = different ? 106 : 236;
      result.data[i + 3] = 255;
    }

    paint.putImageData(result, 0, 0);
    return {
      overlay: changed ? canvas.toDataURL().split(",")[1] : undefined,
      changed,
      total: width * height,
    };
  }, inputs);

  if (overlay) {
    await writeFile(target, Buffer.from(overlay, "base64"));
    return { changed, total, file: target };
  }
}

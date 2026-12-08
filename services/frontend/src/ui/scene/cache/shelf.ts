import { sample } from "~/ui/scene/palette";
import type { Settings } from "~/ui/scene/render";
import { signedIn } from "~/ui/session";
import { shelfKey } from "./key";

const prefix = "atlas-glyphs";
const limit = 200;
let shelf: Shelf | undefined;

export class Shelf {
  private readonly kept = new Map<string, Blob>();
  private opened: Promise<Cache | undefined> | undefined;

  constructor(private readonly version: string) {}

  key(canvas: HTMLCanvasElement, settings: Settings) {
    return shelfKey(settings, canvas, sample(canvas));
  }

  async paint(canvas: HTMLCanvasElement, key: string) {
    const blob = this.kept.get(key) ?? (await this.find(key));
    const brush = blob ? canvas.getContext("2d") : null;

    if (!blob || !brush) {
      return false;
    }

    const image = await createImageBitmap(blob);

    canvas.width = image.width;
    canvas.height = image.height;
    brush.drawImage(image, 0, 0);
    image.close();
    canvas.setAttribute("data-ready", "");

    return true;
  }

  store(canvas: HTMLCanvasElement, key: string) {
    canvas.toBlob((blob) => {
      if (blob && this.kept.size < limit) {
        this.kept.set(key, blob);
        void this.open().then((cache) =>
          cache?.put(this.address(key), new Response(blob)),
        );
      }
    }, "image/png");
  }

  private async find(key: string) {
    const cache = await this.open();
    const found = await cache?.match(this.address(key));

    return found ? found.blob() : undefined;
  }

  private open() {
    this.opened ??= this.prepare().catch(() => undefined);

    return this.opened;
  }

  private async prepare() {
    if (typeof caches === "undefined" || !signedIn()) {
      return undefined;
    }

    const name = `${prefix}:${this.version}`;
    const stale = (await caches.keys()).filter(
      (entry) => entry.startsWith(prefix) && entry !== name,
    );

    await Promise.all(stale.map((entry) => caches.delete(entry)));

    return caches.open(name);
  }

  private address(key: string) {
    return new Request(`/__glyphs/${encodeURIComponent(key)}`);
  }
}

export function stored() {
  const entry = document.querySelector<HTMLScriptElement>("script[type=module][src]");

  shelf ??= new Shelf(entry?.src.split("/").pop() ?? "local");

  return shelf;
}

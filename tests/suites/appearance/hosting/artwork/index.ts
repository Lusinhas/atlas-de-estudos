import { type Asset, catalog } from "@frontend/scripts/assets/catalog";
import type { Route } from "@playwright/test";

const distribution = new URL("../../../../../services/frontend/dist/", import.meta.url);
let listed: Promise<Map<string, Asset>> | undefined;

export async function serveArtwork(route: Route, url: URL) {
  const request = route.request();
  if (
    url.origin !== "https://cdn-icons-png.flaticon.com" ||
    request.isNavigationRequest() ||
    request.method() !== "GET" ||
    request.resourceType() !== "image"
  ) {
    return false;
  }

  listed ??= catalog().then(
    (entries) => new Map(entries.filter((entry) => entry.work).map((a) => [a.url, a])),
  );
  const asset = (await listed).get(url.href);
  if (!asset) {
    return false;
  }

  const file = Bun.file(new URL(asset.path, distribution));
  if (!(await file.exists())) {
    return false;
  }

  const bytes = await file.bytes();
  if (new Bun.CryptoHasher("sha256").update(bytes).digest("hex") !== asset.hash) {
    return false;
  }

  await route.fulfill({ body: Buffer.from(bytes), contentType: "image/png" });
  return true;
}

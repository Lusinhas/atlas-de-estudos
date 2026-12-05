import { fetchNotice, type NoticeCache } from "../../notices/cache";
import { components, type Identity } from "./graph";

const repository = "https://github.com/swagger-api/swagger-ui";
const revision = "d157bfe091710f3a21d4c3be55985293d84b6e57";
export const lockSource = `${repository}/blob/${revision}/package-lock.json`;

const lock = {
  url: `https://raw.githubusercontent.com/swagger-api/swagger-ui/${revision}/package-lock.json`,
  integrity: "sha256-rXRUyV8Vggs7iCVP8AOMDeRuRneoEJft0StEwoc5Pc4=",
};
const index = {
  url: "https://registry.npmjs.org/swagger-ui-dist/5.36.0",
  integrity: "sha256-nkDSsSCgRTgif9lY6CepHiH7O9W2A+zyW8MJIxiB3So=",
};
const spdx = "https://raw.githubusercontent.com/spdx/license-list-data/v3.27.0/text";
export const terms = {
  MIT: {
    url: `${spdx}/MIT.txt`,
    integrity: "sha256-sFeF+fGOZxa6tjQksRRUUTuZQ6IiWVtwQRAJIC/FkrU=",
  },
  "Apache-2.0": {
    url: `${spdx}/Apache-2.0.txt`,
    integrity: "sha256-B05uMshqTA74s+0ltyHKI6yoPfJ3zYgQbvcXfDVGFf8=",
  },
};

export interface Distribution extends Identity {
  url: string;
  integrity: string;
}

export async function sources(cache: NoticeCache, inventory: string) {
  const { packages } = JSON.parse(new TextDecoder().decode(await cache.read(lock)));
  const expected = components(inventory, packages);
  const bytes = await cache.read(index, async () => {
    const metadata = await batch(expected, distribution);

    return new TextEncoder().encode(JSON.stringify(metadata));
  });
  const records = JSON.parse(new TextDecoder().decode(bytes)) as Distribution[];

  if (
    records.length !== expected.length ||
    records.some(
      ({ name, version }, i) =>
        name !== expected[i].name || version !== expected[i].version,
    )
  ) {
    throw new Error("Os metadados npm não correspondem ao inventário do Swagger UI.");
  }

  return records;
}

export async function batch<T, R>(items: T[], job: (item: T) => Promise<R>) {
  const result: R[] = [];

  for (let offset = 0; offset < items.length; offset += 8) {
    result.push(...(await Promise.all(items.slice(offset, offset + 8).map(job))));
  }

  return result;
}

async function distribution({ name, version }: Identity): Promise<Distribution> {
  const url = `https://registry.npmjs.org/${encodeURIComponent(name)}/${encodeURIComponent(version)}`;
  const raw = await fetchNotice(url);
  const official = JSON.parse(new TextDecoder().decode(raw));
  if (
    official.name !== name ||
    official.version !== version ||
    typeof official.dist?.tarball !== "string" ||
    typeof official.dist?.integrity !== "string"
  ) {
    throw new Error(`Distribuição npm sem metadados verificáveis: ${name}@${version}.`);
  }

  return {
    name,
    version,
    url: official.dist.tarball,
    integrity: official.dist.integrity,
  };
}

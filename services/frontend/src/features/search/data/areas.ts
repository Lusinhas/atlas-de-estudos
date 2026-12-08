import type { Api } from "~/application/routing";
import type { Result } from "./result";

type Names = Map<string, string>;

export async function nameAreas(results: Result[], api: Api) {
  const known: Names = new Map();

  for (const item of results) {
    if (item.area && item.area.name !== item.area.slug) {
      known.set(item.area.slug, item.area.name);
    }
  }

  const missing = results.some((item) => item.area && !known.has(item.area.slug));

  if (missing) {
    for (const [slug, name] of await catalogAreas(api)) {
      known.set(slug, name);
    }
  }

  return results.map((item) => named(item, known));
}

function named(item: Result, known: Names): Result {
  if (!item.area) {
    return item;
  }

  const name = known.get(item.area.slug) ?? item.area.name;

  return { ...item, area: { slug: item.area.slug, name } };
}

async function catalogAreas(api: Api): Promise<[string, string][]> {
  try {
    const response = await api("/api/catalog");
    const data: { areas?: { slug?: string; name?: string }[] } = response.ok
      ? await response.json()
      : {};

    return (data.areas ?? []).flatMap(({ slug, name }) =>
      slug && name ? [[slug, name] as [string, string]] : [],
    );
  } catch {
    return [];
  }
}

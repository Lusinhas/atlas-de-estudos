import type { InitialCatalog } from "../src/features/study/initial";

const resources = new Set([
  "lessons",
  "courses",
  "questions",
  "exams",
  "essays",
  "training",
  "search",
  "catalog",
  "institutions",
  "strategies",
  "models",
  "repertoires",
  "essay-library",
]);
const maxBytes = 512 * 1024;

export async function prefetch(
  api: Pick<typeof globalThis, "fetch">,
  url: URL,
  render: (state: InitialCatalog) => string,
) {
  const endpoints = new Set<string>();
  const state: InitialCatalog = { location: url.pathname + url.search, records: {} };
  const initial = render({
    ...state,
    collect(path) {
      const [root, resource] = path.split(/[/?]/, 2);

      if (
        root === "" &&
        path.startsWith("/") &&
        path.length <= 4096 &&
        endpoints.size < 4 &&
        resources.has(resource ?? "")
      ) {
        endpoints.add(path);
      }
    },
  });

  await Promise.all(
    [...endpoints].map(async (path) => {
      try {
        const response = await api.fetch(new URL(`/api${path}`, url), {
          signal: AbortSignal.timeout(3000),
        });
        const data = await boundedJson(response);
        if (data) {
          state.records[path] = data;
        }
      } catch {
        return;
      }
    }),
  );

  const ready = Object.keys(state.records).length > 0;
  return { markup: ready ? render(state) : initial, state: ready ? state : undefined };
}

async function boundedJson(response: Response) {
  if (
    !response.ok ||
    !response.body ||
    Number(response.headers.get("content-length")) > maxBytes
  ) {
    await response.body?.cancel();
    return;
  }

  let size = 0;
  const parts = [];
  const stream = response.body.getReader();
  for (;;) {
    const { done, value } = await stream.read();
    if (done) {
      break;
    }
    size += value.byteLength;
    if (size > maxBytes) {
      await stream.cancel();
      return;
    }
    parts.push(value);
  }

  const data: unknown = JSON.parse(await new Blob(parts).text());
  if (data && typeof data === "object" && !Array.isArray(data)) {
    return data as Record<string, unknown>;
  }
}

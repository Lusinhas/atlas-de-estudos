import { type Suggestion, suggestions } from "./results";

export interface Resolution {
  term: string;
  status: "ready" | "error";
  items: Suggestion[];
}

export function queueSearch(
  term: string,
  publish: (result: Resolution) => void,
  send: typeof fetch = fetch,
  delay = 200,
) {
  const controller = new AbortController();
  const { signal } = controller;
  const timer = setTimeout(async () => {
    const params = new URLSearchParams({ search: term, limit: "3" });

    try {
      const [response, { parseSearch }] = await Promise.all([
        send(`/api/search?${params}`, {
          headers: { Accept: "application/json" },
          signal,
        }),
        import("./validate"),
      ]);

      if (!response.ok) {
        throw new Error("Busca indisponível.");
      }

      const payload = parseSearch(await response.json());

      if (!signal.aborted) {
        publish({ term, status: "ready", items: suggestions(payload) });
      }
    } catch {
      if (!signal.aborted) {
        publish({ term, status: "error", items: [] });
      }
    }
  }, delay);

  return () => {
    clearTimeout(timer);
    controller.abort();
  };
}

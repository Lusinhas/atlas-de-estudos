export async function download(url: string, options: RequestInit = {}) {
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(url, {
        ...options,
        signal: AbortSignal.timeout(20000),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      return new Uint8Array(await response.arrayBuffer());
    } catch (cause) {
      if (attempt >= 3) {
        throw new Error(`Não foi possível obter ${url}.`, { cause });
      }

      await Bun.sleep(attempt * 400);
    }
  }
}

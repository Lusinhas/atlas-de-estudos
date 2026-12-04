import type { RemoteFiles } from "../database/archive/remote";

export function volume(bytes: number) {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KiB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MiB`;
}

export async function publish(
  files: RemoteFiles,
  apply: (file: string) => Promise<void>,
) {
  const total = files.sizes.reduce((a, b) => a + b, 0);
  let done = 0;

  for (const [i, file] of files.files.entries()) {
    const bytes = files.sizes[i] ?? 0;
    const label = `D1 lote ${i + 1}/${files.files.length} · ${volume(bytes)}`;
    const start = performance.now();
    const seconds = () => Math.round((performance.now() - start) / 1000);
    console.error(`${label} · iniciando`);
    const timer = setInterval(() => {
      console.error(`${label} · aguardando confirmação há ${seconds()} s`);
    }, 15_000);

    try {
      await apply(file);
    } finally {
      clearInterval(timer);
    }

    done += bytes;
    console.error(
      `${label} · confirmado em ${seconds()} s · ${volume(done)}/${volume(total)}`,
    );
  }
}

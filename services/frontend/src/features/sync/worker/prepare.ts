import { cacheName, readerUrl, resources } from "./policy";
import { loadShell, shellIcons } from "./shell";

export async function prepareShell(id: string) {
  const target = readerUrl(id);
  const { shell, exposed } = await loadShell(target);

  if (!shell) {
    await forget(target, exposed);
    throw new Error("O leitor exige uma conexão.");
  }

  const cache = await caches.open(cacheName);

  await cache.addAll([...resources, ...(await shellIcons(shell))]);
  await cache.put(target, shell);
}

async function forget(target: string, exposed: boolean) {
  if (exposed) {
    await caches.delete(cacheName);
    return;
  }

  const cache = await caches.open(cacheName);

  await cache.delete(target);
}

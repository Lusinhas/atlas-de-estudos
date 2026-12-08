import { offlineSettled } from "~/features/notebook/owner";
import { readerScope, readerUrl } from "~/features/notebook/worker/policy";

export { readerUrl };

export async function prepareReader(id: string) {
  if (!("serviceWorker" in navigator)) {
    throw new Error("Este navegador não oferece leitura sem rede.");
  }

  await offlineSettled();

  const registration = await navigator.serviceWorker.register("/sw.js", {
    scope: readerScope,
  });
  const worker = registration.installing ?? registration.waiting ?? registration.active;

  if (!worker) {
    throw new Error("O leitor ainda está indisponível. Tente novamente.");
  }

  if (worker.state !== "activated") {
    await new Promise<void>((resolve, reject) => {
      const change = () => {
        if (worker.state === "activated" || worker.state === "redundant") {
          worker.removeEventListener("statechange", change);
          worker.state === "activated"
            ? resolve()
            : reject(new Error("Não foi possível instalar o leitor."));
        }
      };
      worker.addEventListener("statechange", change);
      change();
    });
  }

  await requestReader(worker, id);
}

export function requestReader(worker: ServiceWorker, id: string, patience = 30_000) {
  return new Promise<void>((resolve, reject) => {
    const channel = new MessageChannel();
    const finish = (error?: Error) => {
      clearTimeout(timer);
      worker.removeEventListener("statechange", replaced);
      channel.port1.close();
      error ? reject(error) : resolve();
    };
    const replaced = () => {
      if (worker.state === "redundant") {
        finish(new Error("O leitor foi atualizado. Tente baixar de novo."));
      }
    };
    const timer = setTimeout(
      () => finish(new Error("O leitor demorou demais. Tente novamente.")),
      patience,
    );

    channel.port1.onmessage = ({ data }) =>
      finish(data?.ready ? undefined : new Error("O leitor não pôde ser baixado."));
    worker.addEventListener("statechange", replaced);
    worker.postMessage({ type: "prepare-reader", id }, [channel.port2]);
  });
}

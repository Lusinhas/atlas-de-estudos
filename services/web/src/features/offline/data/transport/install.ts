export async function install() {
  if (!("serviceWorker" in navigator)) {
    throw new Error("Este navegador não oferece suporte ao leitor sem rede.");
  }

  const registration = await navigator.serviceWorker.register(
    "/caderno/sem-rede/worker.js",
    { scope: "/caderno/sem-rede" },
  );
  const worker = registration.installing ?? registration.waiting ?? registration.active;

  if (!worker) {
    throw new Error("Não foi possível instalar os arquivos do leitor.");
  }

  if (worker.state !== "activated") {
    await activation(worker);
  }
}

function activation(worker: ServiceWorker) {
  return new Promise<void>((resolve, reject) => {
    const timeout = AbortSignal.timeout(20_000);
    const check = () => {
      if (worker.state === "activated") {
        resolve();
      }
      if (worker.state === "redundant") {
        unavailable();
      }
    };

    const unavailable = () =>
      reject(new Error("Não foi possível instalar o leitor sem rede."));
    worker.addEventListener("statechange", check, { signal: timeout });
    timeout.addEventListener("abort", unavailable, { once: true });
    check();
  });
}

export async function installReader() {
  if (!("serviceWorker" in navigator) || !globalThis.isSecureContext) {
    throw new Error("Este navegador não oferece leitura sem rede neste endereço.");
  }

  const registration = await navigator.serviceWorker.register("/estudo-offline.js", {
    scope: "/caderno",
    updateViaCache: "none",
  });

  const worker = registration.installing ?? registration.waiting ?? registration.active;

  if (!worker) {
    throw new Error("O leitor sem rede não ficou disponível.");
  }

  await new Promise<void>((resolve, reject) => {
    const check = () => {
      if (worker.state === "activated" || worker.state === "redundant") {
        worker.removeEventListener("statechange", check);

        if (worker.state === "activated") {
          resolve();
        } else {
          reject(new Error("Não foi possível instalar o leitor sem rede."));
        }
      }
    };
    worker.addEventListener("statechange", check);
    check();
  });
}

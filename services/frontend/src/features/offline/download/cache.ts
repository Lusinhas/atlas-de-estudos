import { useEffect, useState } from "react";
import { offlineSettled } from "~/features/notebook/owner";
import type { Item } from "~/features/offline/storage";
import { prepareReader, readerUrl } from "./prepare";

async function ready(id: string) {
  const url = readerUrl(id);

  await offlineSettled();

  if (
    "serviceWorker" in navigator &&
    (await caches.match(url)) &&
    (await navigator.serviceWorker.getRegistration(url))?.active
  ) {
    return;
  }

  await prepareReader(id);
}

export function useCached(items: Item[]) {
  const [cached, setCached] = useState(new Map<string, boolean>());
  useEffect(() => {
    let active = true;
    const mark = (id: string, ok: boolean) => {
      if (active) {
        setCached((prior) => new Map(prior).set(id, ok));
      }
    };

    for (const item of items) {
      ready(item.id)
        .then(() => mark(item.id, true))
        .catch(() => mark(item.id, false));
    }

    return () => {
      active = false;
    };
  }, [items]);

  return cached;
}

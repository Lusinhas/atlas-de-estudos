import { useCallback, useEffect, useRef, useState } from "react";

import { type Catalog, catalog } from "../data";

export function useCatalog() {
  const pending = useRef<AbortController | null>(null);
  const [data, setData] = useState<Catalog>();
  const [failed, fail] = useState(false);

  const retry = useCallback(() => {
    pending.current?.abort();
    const request = new AbortController();
    pending.current = request;
    fail(false);

    void catalog(request.signal).then(
      (value) => {
        if (!request.signal.aborted) {
          setData(value);
        }
      },
      () => {
        if (!request.signal.aborted) {
          fail(true);
        }
      },
    );
  }, []);

  useEffect(() => {
    retry();
    return () => pending.current?.abort();
  }, [retry]);

  return { data, failed, retry };
}

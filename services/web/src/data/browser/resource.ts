import { useCallback, useEffect, useRef, useState } from "react";

type Reader<T> = (signal: AbortSignal) => Promise<T>;

interface Load<T> {
  reader: Reader<T>;
  revision: string | number;
  data?: T;
  failed?: boolean;
}

export function useResource<T>(reader: Reader<T>, revision: string | number = 0) {
  const [result, publish] = useState<Load<T>>();
  const active = useRef<AbortController | null>(null);

  const refresh = useCallback(() => {
    active.current?.abort();
    const request = new AbortController();
    active.current = request;
    const identity = { reader, revision };

    publish(identity);
    reader(request.signal).then(
      (data) => !request.signal.aborted && publish({ ...identity, data }),
      () => !request.signal.aborted && publish({ ...identity, failed: true }),
    );
  }, [reader, revision]);

  useEffect(() => {
    refresh();

    return () => active.current?.abort();
  }, [refresh]);

  const current =
    result?.reader === reader && result.revision === revision ? result : undefined;

  return { data: current?.data, failed: current?.failed, refresh };
}

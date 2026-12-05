import { useEffect, useState } from "react";

export function useFragment() {
  const [token, setToken] = useState<string>();

  useEffect(() => {
    const receive = () => {
      const fragment = location.hash.slice(1);

      if (fragment) {
        history.replaceState(history.state, "", location.pathname + location.search);
        setToken(fragment);
      } else {
        setToken((previous) => previous ?? "");
      }
    };

    receive();
    window.addEventListener("hashchange", receive);
    return () => window.removeEventListener("hashchange", receive);
  }, []);

  return [token, () => setToken("")] as const;
}

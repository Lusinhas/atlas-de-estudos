import { useCallback, useEffect, useState } from "react";

export function useFragment(store = true) {
  const [token, setToken] = useState<string>();

  useEffect(() => {
    const receive = () => {
      const fragment = location.hash.slice(1);

      if (fragment) {
        history.replaceState(history.state, "", location.pathname + location.search);
        setToken(store ? fragment : "");
      } else {
        setToken((previous) => (store ? (previous ?? "") : ""));
      }
    };

    receive();
    window.addEventListener("hashchange", receive);
    return () => window.removeEventListener("hashchange", receive);
  }, [store]);

  const clear = useCallback(() => setToken(""), []);

  return [token, clear] as const;
}

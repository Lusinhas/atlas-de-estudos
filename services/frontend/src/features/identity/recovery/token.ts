import { useEffect, useState } from "react";

export function useFragment() {
  const [token, setToken] = useState<string>();

  useEffect(() => {
    const fragment = location.hash.slice(1);

    if (fragment) {
      history.replaceState(history.state, "", location.pathname + location.search);
    }

    setToken((previous) => fragment || previous || "");
  }, []);

  return [token, () => setToken("")] as const;
}

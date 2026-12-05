import { useEffect, useRef, useState } from "react";
import { accountScreen } from "./route";

interface Entry {
  address: string;
  recipient?: string;
}

export function useSignupNavigation(address: string, authenticated: boolean) {
  const [entry, setEntry] = useState<Entry>({ address });
  const url = new URL(entry.address);
  const screen = accountScreen(url, authenticated);
  const previous = useRef(screen);

  useEffect(() => {
    const restore = () => {
      const target = location.origin + location.pathname + location.search;
      setEntry((current) =>
        current.address === target ? current : { address: target },
      );
    };
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, []);

  useEffect(() => {
    if (screen !== previous.current) {
      previous.current = screen;
      document.getElementById("identity-title")?.focus();
    }
  }, [screen]);

  function registered(recipient: string) {
    const next = new URL("/?conta=confira-email", url);
    history.pushState(null, "", next);
    setEntry({ address: next.href, recipient });
  }

  return { url, screen, recipient: entry.recipient, registered };
}

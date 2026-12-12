import { createContext, type ReactNode, useContext, useSyncExternalStore } from "react";
import { defaultSite, type Site } from "./site";

class SiteStore {
  private current = defaultSite;
  private readonly listeners = new Set<() => void>();

  read = () => this.current;

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);

    return () => {
      this.listeners.delete(listener);
    };
  };

  adopt(site: Site) {
    this.current = site;

    for (const listener of this.listeners) {
      listener();
    }
  }
}

const store = new SiteStore();
const SiteContext = createContext<Site | undefined>(undefined);

export function SiteProvider({ site, children }: { site?: Site; children: ReactNode }) {
  return (
    <SiteContext.Provider value={site ?? defaultSite}>{children}</SiteContext.Provider>
  );
}

export function useSite() {
  const provided = useContext(SiteContext);

  return useSyncExternalStore(
    store.subscribe,
    store.read,
    () => provided ?? store.read(),
  );
}

export function adoptSite(site?: Site) {
  store.adopt(site ?? defaultSite);
}

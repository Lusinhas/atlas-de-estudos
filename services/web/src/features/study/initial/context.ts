import { createContext, useContext } from "react";
import { useLocation } from "react-router";

export interface InitialCatalog {
  location: string;
  records: Record<string, Record<string, unknown>>;
  collect?: (endpoint: string) => void;
}

export const CatalogContext = createContext<InitialCatalog | undefined>(undefined);

export function useInitial(endpoint: string) {
  const catalog = useContext(CatalogContext);
  const location = useLocation();

  if (!catalog || catalog.location !== location.pathname + location.search) {
    return undefined;
  }

  catalog.collect?.(endpoint);
  return catalog.records[endpoint];
}

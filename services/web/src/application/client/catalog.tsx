import { type ReactNode, useEffect, useState } from "react";
import { useLocation } from "react-router";
import { CatalogContext, type InitialCatalog } from "../../features/study/initial";

export function ClientCatalog({ children }: { children: ReactNode }) {
  const [catalog, clear] = useState(readCatalog);
  const { pathname, search } = useLocation();

  useEffect(() => {
    if (catalog && catalog.location !== pathname + search) {
      clear(undefined);
    }
  }, [catalog, pathname, search]);

  return <CatalogContext.Provider value={catalog}>{children}</CatalogContext.Provider>;
}

function readCatalog(): InitialCatalog | undefined {
  const payload = document.getElementById("catalog-initial")?.textContent;
  return payload ? (JSON.parse(payload) as InitialCatalog) : undefined;
}

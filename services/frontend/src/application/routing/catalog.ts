import type { Snapshot } from "~/application/routing";

const listings = new Set([
  "/aulas",
  "/busca",
  "/provas",
  "/questoes",
  "/redacoes",
  "/redacoes/modelos",
  "/redacoes/repertorios",
]);

export function isListing(page: Snapshot) {
  if (page.status !== 200 || page.landing) {
    return false;
  }

  const path = new URL(page.url).pathname;
  return listings.has(path) || /^\/provas\/[^/]+\/\d{4}$/.test(path);
}

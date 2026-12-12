export function address(site: { origin: string }, path: string) {
  return new URL(path, site.origin).href;
}

export function query(values: Array<[string, string]>) {
  const url = new URL("https://atlas.test/questoes");
  url.search = new URLSearchParams(values).toString();

  return new Request(url);
}

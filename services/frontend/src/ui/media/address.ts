const base = "https://atlas.invalid";

export function assetPath(value: string) {
  if (!/^\/(?![/\\])/.test(value)) {
    return;
  }

  const url = URL.parse(value, base);

  if (
    url?.origin === base &&
    /^\/api\/(?:assets|midias|acervo\/midia)\/[^/]/.test(url.pathname)
  ) {
    const path = url.pathname
      .replace(/^\/api\/acervo\/midia\//, "/api/assets/media/")
      .replace(/^\/api\/midias\//, "/api/assets/");

    return path + url.search + url.hash;
  }
}

export function imageSource(value: unknown) {
  if (typeof value !== "string") {
    return;
  }

  const local = assetPath(value);

  if (local) {
    return local;
  }

  const url = URL.parse(value);

  if (url?.protocol === "https:" && !url.username && !url.password) {
    return url.href;
  }
}

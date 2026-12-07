interface Credit {
  path: string;
  work?: string;
  description?: string;
}

export function credits(assets: Credit[]) {
  const works = assets.filter((asset) => asset.work);
  const lines = works.map(({ path, work, description }) =>
    [path, description, "Stickers no Flaticon", work].filter(Boolean).join(" · "),
  );

  return [
    "Ilustrações das páginas de estudo",
    "Ilustrações de Stickers no Flaticon",
    "https://www.flaticon.com/authors/stickers",
    "Licença Flaticon para uso com atribuição",
    "https://media.flaticon.com/license/license.pdf",
    "https://www.flaticon.com/terms-of-use",
    "",
    ...lines,
    "",
    "IBM Plex Sans, Instrument Sans e Jersey 15 · SIL Open Font License 1.1",
    "/fonts/plex/OFL.txt",
    "/fonts/instrument/OFL.txt",
    "/fonts/jersey/OFL.txt",
    "",
  ].join("\n");
}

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
    "Instrument Sans, Atlas Incisa e Atlas Incisa Pixel (derivadas de Bricolage Grotesque) · SIL Open Font License 1.1",
    "/fonts/instrument/OFL.txt",
    "/fonts/incisa/OFL.txt",
    "",
  ].join("\n");
}

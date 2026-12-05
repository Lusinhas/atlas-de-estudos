interface Credit {
  path: string;
  work?: string;
  description?: string;
}

export function credits(assets: Credit[]) {
  const works = assets.filter((asset) => asset.work);
  const lines = works.map(({ path, work, description }) =>
    [path, description, work].filter(Boolean).join(" · "),
  );

  return [
    "Ilustrações das páginas de estudo",
    "Stickers no Flaticon · Retro Cartoon Flat",
    "https://www.flaticon.com/authors/stickers",
    "Licença Flaticon para uso com atribuição",
    "https://www.flaticon.com/license/license.pdf",
    "",
    ...lines,
    "",
    "Inter e Atlas Incisa (derivada de Bricolage Grotesque) · SIL Open Font License 1.1",
    "/fonts/inter/OFL.txt",
    "/fonts/incisa/OFL.txt",
    "",
  ].join("\n");
}

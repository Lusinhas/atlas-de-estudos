const aliases: Record<string, string> = {
  studio: "home-hero",
  matematica: "area-matematica",
  natureza: "area-natureza",
  humanas: "area-humanas",
  linguagens: "area-linguagens",
  redacao: "questions",
};

export function sticker(name: string) {
  return aliases[name] ?? name;
}

export function recoverPicture(image: HTMLImageElement | null) {
  if (!image?.complete || image.naturalWidth) {
    return;
  }

  const fallback = image.dataset.fallback;

  if (fallback && image.getAttribute("src") !== fallback) {
    image.src = fallback;
  } else {
    image.hidden = true;
  }
}

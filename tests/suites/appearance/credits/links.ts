export const links = [
  ["Ilustrações de Stickers no Flaticon", "https://www.flaticon.com/authors/stickers"],
  ["Obras e licenças", "/art/credits.txt"],
];

export function insertCredits(target: Element, entries: string[][]) {
  const credits = document.createElement("small");
  Object.assign(credits.style, {
    display: "flex",
    flexWrap: "wrap",
    alignContent: "flex-start",
    gap: "0.25rem 1rem",
    minHeight: "calc(clamp(1.15rem, 3.5vw, 3rem) - 0.8rem)",
    paddingBottom: "0.5rem",
  });

  for (const [title, href] of entries) {
    const link = document.createElement("a");
    link.href = href;
    link.textContent = title;
    link.style.color = "#284e91";
    link.style.textUnderlineOffset = "3px";
    credits.append(link);
  }

  target.append(credits);
  return credits;
}

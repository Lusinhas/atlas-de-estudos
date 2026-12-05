const sections = new Set([
  "area-linguagens",
  "area-humanas",
  "area-natureza",
  "area-matematica",
  "library",
  "questions",
  "exams",
  "writing",
  "tracks",
  "notebook",
  "sync",
  "search",
  "models",
  "references",
  "home-faq",
  "notebook-empty",
  "home-learn",
  "home-practice",
  "home-write",
]);
const webp = new Set([
  "area-natureza",
  "area-matematica",
  "questions",
  "exams",
  "home-learn",
  "home-practice",
]);

export function sectionCover(name: string) {
  if (name === "home-hero" || name === "strategy" || name === "proposal") {
    const file = name === "home-hero" ? "student" : name;

    return { url: `/art/sections/${file}.png`, width: 512, height: 512 };
  }

  if (!sections.has(name)) {
    return;
  }

  const extension = webp.has(name) ? "webp" : "png";

  return { url: `/art/sections/${name}.${extension}`, width: 512, height: 512 };
}

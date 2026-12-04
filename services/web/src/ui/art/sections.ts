const sections: Record<string, [number, true?]> = {
  "area-linguagens": [10983694],
  "area-humanas": [4860843],
  "area-natureza": [12960616, true],
  "area-matematica": [9890270, true],
  library: [4860759],
  questions: [12558972, true],
  exams: [4860861, true],
  writing: [8340124],
  tracks: [8136650],
  notebook: [11483681],
  sync: [7430577],
  search: [7216577],
  models: [4860791],
  references: [11490136],
  "home-faq": [4860852],
  "notebook-empty": [4860754],
  "home-learn": [4860819, true],
  "home-practice": [4860880, true],
  "home-write": [7139107],
};

export function sectionCover(name: string) {
  if (name === "home-hero" || name === "strategy" || name === "proposal") {
    const file = name === "home-hero" ? "student" : name;

    return { url: `/art/sections/${file}.png`, width: 512, height: 512 };
  }

  const art = Object.hasOwn(sections, name) ? sections[name] : undefined;

  if (!art) {
    return;
  }

  const [id, alternative] = art;

  const remote = `https://cdn-icons-png.flaticon.com/512/${Math.floor(id / 1000)}/${id}.png`;

  return {
    url: alternative ? `/art/sections/${name}.webp` : remote,
    width: 512,
    height: 512,
    fallback: alternative ? remote : undefined,
  };
}

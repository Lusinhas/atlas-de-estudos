export const origin = "https://atlas.example";
export const facets = {
  institutions: [
    { slug: "fuvest", shortName: "Fuvest", count: 12 },
    { slug: "unicamp", shortName: "Unicamp", count: 8 },
  ],
  years: [{ year: 2026, count: 20 }],
  areas: [{ area: "matematica", slug: "matematica", name: "Matemática", count: 9 }],
  kinds: [
    { kind: "objetiva", count: 15 },
    { kind: "redacao", count: 2 },
  ],
  difficulties: [{ difficulty: "medio", value: "medio", count: 7 }],
};
export const archive = {
  institutions: [
    { slug: "fuvest", name: "Fundação Universitária", shortName: "Fuvest", count: 3 },
  ],
  years: [
    { year: 2026, count: 2 },
    { year: 2025, count: 1 },
  ],
  phases: [
    { value: "2ª fase", count: 1 },
    { value: "1ª fase", count: 2 },
  ],
  kinds: [
    { kind: "vestibular", count: 2 },
    { kind: "seriado", count: 1 },
  ],
};
export const single = {
  ...archive,
  years: [{ year: 2026, count: 3 }],
  kinds: [{ kind: "vestibular", count: 3 }],
};

export function names(list: { name: string }[]) {
  return list.map(({ name }) => name);
}
